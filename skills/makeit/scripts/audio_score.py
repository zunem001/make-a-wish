"""Render original notes and seeded sound effects against an authored picture clock."""
import csv
import hashlib
import math
import re
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

from narration_mix import decode
from story import RATE, check, load, save


def gain(db):
    return 10**(db/20)


def exact_int(value, lo, hi, label):
    check(type(value) is int and lo<=value<=hi,label)
    return value


def value(n, lo, hi, label):
    check(type(n) in (int,float) and math.isfinite(n) and lo<=n<=hi,label)
    return n


def clock(path):
    plan=load(path)
    fps=exact_int(plan["fps"],1,120,"invalid episode frame rate")
    total=0
    bounds={}
    for shot in plan["shots"]:
        check(shot["id"] not in bounds,"duplicate shot id")
        n=exact_int(shot["frames"],1,3600,"invalid shot frame budget")
        bounds[shot["id"]]=(total,n)
        total+=n
    check(0<total<=fps*3600,"episode audio must be from one frame to one hour")
    return fps,total,bounds


def place(n, event_id, timeline):
    _,total,bounds=timeline
    if "frame" in n:
        check("shot" not in n and "offset" not in n,event_id+" has conflicting frame sources")
        return exact_int(n["frame"],0,total-1,event_id+" is outside the episode")
    start,count=bounds[n["shot"]]
    return start+exact_int(n["offset"],0,count-1,event_id+" is outside its shot")


def stereo(mono, pan):
    return mono[:,None]*np.sqrt([1-pan,1+pan])


def blend(track, signal, start):
    a=max(0,start)
    b=min(len(track),start+len(signal))
    if a<b:
        track[a:b]+=signal[a-start:b-start]
    return max(0,b-a)


def fade_edges(signal, ms=8):
    n=min(len(signal)//2,round(RATE*ms/1000))
    if n:
        envelope=np.linspace(0,1,n)
        signal[:n]*=envelope[:,None]
        signal[-n:]*=envelope[::-1,None]
    return signal


def recipe(name, size, seed, sync, root):
    rng=np.random.default_rng(seed)
    t=np.arange(size)/RATE
    s=np.maximum(0,(np.arange(size)-sync)/RATE)
    start=(1-np.exp(-s/.012))*np.exp(-s/.63)
    if name=="bell":
        f=root*np.array([1,1.91,2.77,3.98,5.13])
        a=[.48,.21,.10,.045,.02]
        decay=[1.35,.86,.61,.41,.18]
        phase=rng.uniform(-.054,.054,len(a))
        ring=sum(x*np.exp(-s/d)*np.sin(2*np.pi*hz*s+p) for hz,x,d,p in zip(f,a,decay,phase))
        mono=(1-np.exp(-s/.011))*ring
        out=stereo(mono,.04)
        out[:,1]+=.019*np.sin(2*np.pi*f[1]*s)*(1-np.exp(-s/.03))*np.exp(-s/.71)
    elif name=="spark":
        pitch=2*np.pi*(root*s+11*(1-np.exp(-s*5)))
        out=stereo(start*(.60*np.sin(pitch)+.14*np.sin(2.004*pitch)*np.exp(-s*6)),.03)
    elif name=="surf":
        raw=sosfilt(butter(2,[80,810],fs=RATE,btype="bandpass",output="sos"),rng.normal(size=(size,2)),axis=0)
        out=raw*(.18+.13*np.sin(2*np.pi*t*.19)**2)[:,None]
    elif name=="lift":
        sweep=sosfilt(butter(2,[160,1250],fs=RATE,btype="bandpass",output="sos"),
                      rng.normal(size=(size,2)),axis=0)
        phase=(np.arange(size)-sync)/max(1,sync)
        out=sweep*(.38*np.exp(-np.where(phase<0,phase**2*5,phase*9)))[:,None]
    else:
        raise ValueError(f"unknown sound recipe: {name}")
    return fade_edges(out,75 if name=="surf" else 8)


def _library(folder):
    entries=load(folder/"index.json")
    with (folder/"licences.csv").open(newline="",encoding="utf-8-sig") as file:
        rows={}
        for row in csv.DictReader(file):
            check(row["asset"] not in rows,"duplicate audio licence row")
            rows[row["asset"]]=row
    return entries,rows


def _licensed(row,key):
    check(row is not None,f"{key} has no licence row")
    check(row["commercial_ok"].strip().lower()=="yes",f"{key} lacks commercial-use clearance")
    terms=row["licence"].strip().lower()
    provenance=(row["source"]+" "+row["source_url"]).casefold().replace("-","").replace("_","")
    restricted=("hunyuanvideofoley","mmaudio","audiocraft","tangoflux","thinksound","foleyomni","controlfoley")
    check(not any(item in provenance for item in restricted),f"{key} uses a restricted source for this studio")
    check("nc" not in re.findall(r"[a-z]+",terms)
          and "noncommercial" not in terms and "non-commercial" not in terms,f"{key} is non-commercial")
    check(bool(row["source"] and row["licence"]),f"{key} needs provenance and licence")
    if terms!="original":
        check(row["source_url"].startswith("https://") and row["licence_url"].startswith("https://"),
              f"{key} needs source and licence URLs")


def render_cues(cues_path, plan_path, folder, out):
    timeline=clock(plan_path)
    fps,total,_=timeline
    entries,rows=_library(folder)
    cues=load(cues_path)["cues"]
    check(bool(cues),"no audio cues")
    seen=set()
    track=np.zeros((round(total*RATE/fps),2),dtype=np.float64)
    report=[]
    for cue in cues:
        event=cue["id"]
        check(event not in seen and bool(cue.get("note")),f"invalid or duplicate cue {event}")
        seen.add(event)
        key=cue["asset"]
        frame=place(cue,event,timeline)
        item=entries[key]
        row=rows.get(key)
        _licensed(row,key)
        point=exact_int(item["syncSample"],0,RATE*3600,key+" has an invalid sync sample")
        if "file" in item:
            path=(folder/item["file"]).resolve()
            check(path.is_relative_to(folder.resolve()),key+" escapes the audio library")
            digest=hashlib.sha256(path.read_bytes()).hexdigest()
            check(digest==item.get("sha256"),f"{key} does not match the reviewed sample")
            signal=decode(path).astype(np.float64)
            provenance={"file":item["file"],"sha256":digest}
        else:
            size=round(RATE*value(cue.get("seconds",item["seconds"]),.06,3600,key+" has invalid length"))
            seed=exact_int(cue.get("seed",item["seed"]),0,2**32-1,key+" has an invalid seed")
            root=value(cue.get("root",item.get("root",220)),25,4000,key+" has invalid pitch")
            signal=recipe(item["recipe"],size,seed,point,root)
            provenance={"recipe":item["recipe"],"seed":seed,"root":root}
        check(point<len(signal),key+" has a sync point outside the sound")
        pan=value(cue.get("pan",0),-1,1,event+" has invalid pan")
        level=value(cue.get("gainDb",0),-80,12,event+" has invalid gain")
        at=round(frame*RATE/fps)
        copied=blend(track,signal*gain(level)*np.sqrt([1-pan,1+pan]),at-point)
        report.append({"id":event,"note":cue["note"],"asset":key,"frame":frame,"eventSample":at,
                       "startSample":at-point,"syncSample":point,"placedSamples":copied,
                       "gainDb":level,"pan":pan,"licence":row["licence"],"source":row["source_url"],**provenance})
    out.mkdir(parents=True,exist_ok=False)
    wavfile.write(out/"sfx.wav",RATE,fade_edges(track,42).astype(np.float32))
    save(out/"cues.json",{"fps":fps,"sampleRate":RATE,"totalFrames":total,"cues":report})


def render_score(score_path, plan_path, out):
    fps,total,_=clock(plan_path)
    n=round(total*RATE/fps)
    src=load(score_path)
    bpm=value(src["bpm"],25,250,"invalid tempo")
    tracks={name:np.zeros((n,2),dtype=np.float64) for name in ("felt","pad")}
    notes=src["notes"]
    check(bool(notes) and isinstance(src.get("key"),str) and src["key"].strip(),"write a key and some notes")
    for note in notes:
        part=note["part"]
        midi=exact_int(note["midi"],21,96,"invalid MIDI pitch")
        start=round(value(note["beat"],0,n/RATE*bpm/60,"note begins outside the score")*60/bpm*RATE)
        dur=value(note["hold"],.05,16,"invalid note length")*60/bpm
        level=value(note["gainDb"],-65,0,"invalid note gain")
        pan=value(note.get("pan",0),-1,1,"invalid note pan")
        t=np.arange(round((dur+1.6)*RATE))/RATE
        ph=2*np.pi*440*2**((midi-69)/12)*t
        if part=="felt":
            tone=np.sin(ph)+.12*np.sin(2.004*ph)*np.exp(-t*3)+.04*np.sin(3.008*ph)*np.exp(-t*7)
            envelope=(1-np.exp(-t*48))*np.exp(-t/(.29+dur*.51))
        elif part=="pad":
            tone=.56*np.sin(ph)+.32*np.sin(ph*.997)+.12*np.sin(2.002*ph)
            envelope=np.minimum(1,t/.42)*np.exp(-np.maximum(0,t-dur)*2.1)*(.87+.13*np.sin(t*2.7)**2)
        else:
            raise ValueError(f"unknown instrument: {part}")
        blend(tracks[part],fade_edges(stereo(tone*envelope*gain(level),pan),25),start)
    out.mkdir(parents=True,exist_ok=False)
    for part,data in tracks.items():
        wavfile.write(out/(part+".wav"),RATE,fade_edges(data,580).astype(np.float32))
    wavfile.write(out/"music.wav",RATE,sum(tracks.values()).astype(np.float32))
    save(out/"score.json",{"title":src["title"],"bpm":bpm,"key":src["key"],"notes":len(notes),
                          "recording":"Original code-based instruments","licence":"Original","seconds":n/RATE})
