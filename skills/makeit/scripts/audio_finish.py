"""Prepare a polished narration mix, retain its stems, and verify an encoded master."""
import hashlib
import json
import math
import subprocess

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import sosfilt

from narration_mix import decode, meter
from story import RATE, check, load, save

# BS.1770 K weighting at 48 kHz. Window levels below use the same channel sum.
K_WEIGHT=[
    [1.53512485958697,-2.69169618940638,1.19839281085285,1,-1.69065929318241,.73248077421585],
    [1,-2,1,1,-1.99004745483398,.99007225036621],
]
VOICE_FILTER=("highpass=f=78,acompressor=threshold=0.105:ratio=2.2:attack=10:"
              "release=145:knee=2.8:makeup=1,equalizer=f=2860:t=q:w=1.15:g=1.05,deesser=i=0.16:m=0.36")
MUSIC_FILTER="highpass=f=47,equalizer=f=2350:t=q:w=1.05:g=-2.7"


def gain(db):
    return 10**(db/20)


def run(*args, capture=True):
    return subprocess.run([str(x) for x in args],check=True,capture_output=capture)


def filtered(path,filters,n):
    result=run("ffmpeg","-v","error","-nostdin","-i",path,"-vn","-af",filters,
               "-f","f32le","-ar",RATE,"-ac",2,"-")
    wave=np.frombuffer(result.stdout,dtype="<f4").reshape(-1,2).copy()
    check(len(wave)==n and np.isfinite(wave).all(),f"{path} does not match the locked audio clock")
    return wave


def blocks(x,starts,block):
    power=np.sum(sosfilt(K_WEIGHT,x,axis=0)**2,axis=1)
    sample=np.concatenate(([0.],np.cumsum(power,dtype=np.float64)))
    return -.691+10*np.log10(np.maximum(1e-14,(sample[starts+block]-sample[starts])/block))


def measurement(path):
    x=meter(path,"loudnorm=print_format=json")
    return {key:(p if math.isfinite(p) else None)
            for key,p in (("lufs",float(x["input_i"])),("truePeakDbtp",float(x["input_tp"])))}


def _balance(voice,music,pre_music,effects):
    block,hop=RATE*2//5,RATE//5
    starts=np.arange(0,len(voice)-block+1,hop)
    v,m,pre,e,b=[blocks(w,starts,block) for w in (voice,music,pre_music,effects,music+effects)]
    hot=v>-30
    check(np.any(hot),"no active voice windows after treatment")
    def summary(data,mask):
        x=data[mask]
        return None if not len(x) else round(float(np.median(x)),2)
    voice_music=summary(v-m,hot)
    depth=summary(pre-m,hot)
    warnings=[{"seconds":int(t)/RATE,"effectBelowVoiceDb":round(float(delta),2)}
              for t,delta in zip(starts[hot],(v-e)[hot]) if delta<3]
    return {"speechWindows":int(np.count_nonzero(hot)),
            "voiceMinusMusicDb":voice_music,"voiceMinusBackgroundDb":summary(v-b,hot),
            "lowerDecileVoiceMinusBackgroundDb":round(float(np.quantile((v-b)[hot],.1)),2),
            "medianDuckSpeechDb":depth,"medianDuckPausesDb":summary(pre-m,~hot),
            "medianBackgroundInPausesLufs":summary(b,~hot),"effectOverlaps":warnings,
            "gate":{"musicBalance":15<=voice_music<=25,"duckDepth":6<=depth<=10,
                    "effectHeadroom":not warnings}}


def _master(raw,path,target,ceiling):
    original=measurement(raw)
    check(original["lufs"] is not None,"premaster is silent")
    trim=target-original["lufs"]
    for pass_number in range(1,6):
        chain=(f"volume={trim:.6f}dB,aresample=192000,alimiter=limit={gain(ceiling):.8f}:attack=3:"
               "release=75:level=false:latency=true,aresample=48000")
        run("ffmpeg","-v","error","-y","-nostdin","-i",raw,"-af",chain,"-ar",RATE,"-c:a","pcm_s24le",path)
        actual=measurement(path)
        if abs(actual["lufs"]-target)<=.15:
            break
        trim+=target-actual["lufs"]
    return actual,{"gainDb":round(trim,3),"oversample":4,"ceilingDbfs":ceiling,"passes":pass_number}


def mix(voice_dir,bed,fx,out,target=-14,ceiling=-1.7,duck_db=8.8,effect_db=0):
    check(-30<=target<=-10 and -12<=ceiling<=-1.2,"invalid master targets")
    check(4<=duck_db<=14 and -40<=effect_db<=6,"invalid duck or effect level")
    timing=load(voice_dir/"timing.json")
    fps,total=timing["fps"],timing["totalFrames"]
    n=round(total*RATE/fps)
    vo_path=voice_dir/"voice.wav"
    voice=filtered(vo_path,VOICE_FILTER,n)
    raw_music=filtered(bed,MUSIC_FILTER,n)
    effects=filtered(fx,"highpass=f=43",n)
    # Follow the voice across syllables and leave the authored gaps audible.
    energy=np.sqrt(np.maximum(0,uniform_filter1d(np.mean(voice**2,axis=1),int(RATE*.044))))
    presence=np.clip((energy-.009)/.060,0,1)
    presence=maximum_filter1d(presence,int(RATE*.17))
    presence=uniform_filter1d(presence,int(RATE*.33))
    envelope=gain(-duck_db*presence)[:,None]
    music=raw_music*envelope
    block=RATE*2//5
    starts=np.arange(0,n-block+1,RATE//5)
    vocal=blocks(voice,starts,block)
    keyed=vocal>-30
    check(bool(np.any(keyed)),"the episode contains no measured narration")
    voice_minus_music=float(np.median((vocal-blocks(music,starts,block))[keyed]))
    check(voice_minus_music<85,"the music bed is silent while the voice speaks")
    music_trim=voice_minus_music-20
    music*=gain(music_trim)
    raw_music*=gain(music_trim)
    # Allow quiet foley through the line without covering consonants.
    effects*=gain(effect_db-4.4*presence)[:,None]
    balance=_balance(voice,music,raw_music,effects)
    out.mkdir(parents=True,exist_ok=False)
    master_path=out/"master.wav"
    stems={}
    for label,w in (("voice",voice),("music",music),("effects",effects),("premaster",voice+music+effects)):
        file=out/(label+".wav")
        wavfile.write(file,RATE,w.astype(np.float32))
        stems[label]=measurement(file)
    master,limiter=_master(out/"premaster.wav",master_path,target,ceiling)
    check(len(decode(master_path))==n,"lookahead mastering changed the narration duration")
    checks={**balance.pop("gate"),"masterLoudness":abs(master["lufs"]-target)<=.5,
            "masterTruePeak":master["truePeakDbtp"]<=-1.0}
    report={"fps":fps,"frames":total,"seconds":n/RATE,"sampleRate":RATE,"voiceEngine":timing["engine"],
            "lockedVoiceSha256":hashlib.sha256(vo_path.read_bytes()).hexdigest(),"voiceFilter":VOICE_FILTER,
            "musicTrimDb":round(music_trim,2),"effectTrimDb":effect_db,"requestedDuckDb":duck_db,
            "limiter":limiter,"targetLufs":target,"stems":stems,
            "master":master,"balance":balance,"gate":{**checks,"pass":all(checks.values())}}
    save(out/"report.json",report)
    check(report["gate"]["pass"],f"mix checks failed; inspect {out/'report.json'}")


def streams(path):
    return json.loads(run("ffprobe","-v","error","-show_streams","-of","json",path).stdout)["streams"]


def picture_digest(path):
    return run("ffmpeg","-v","error","-i",path,"-map","0:v:0","-c","copy","-f","hash","-hash","sha256","-").stdout.decode().strip()


def deliver(picture,mix_dir,out):
    report=load(mix_dir/"report.json")
    check(report["gate"]["pass"],"resolve mix checks before encoding")
    src=next(s for s in streams(picture) if s["codec_type"]=="video")
    fps_a,fps_b=map(int,src["avg_frame_rate"].split("/"))
    check(int(src["nb_frames"])==report["frames"] and fps_a==report["fps"]*fps_b,
          "the edit does not match the mastered timeline")
    out.mkdir(parents=True,exist_ok=False)
    output=out/"film.mp4"
    run("ffmpeg","-v","error","-nostdin","-i",picture,"-i",mix_dir/"master.wav","-map","0:v:0",
        "-map","1:a:0","-map","0:s?","-c:v","copy","-c:s","copy","-c:a","aac","-b:a","256k",
        "-ar",RATE,"-movflags","+faststart",output)
    run("ffmpeg","-v","error","-xerror","-nostdin","-i",output,"-f","null","-")
    digest=picture_digest(output)
    check(digest==picture_digest(picture),"picture packets changed during the audio replacement")
    audio=next(s for s in streams(output) if s["codec_type"]=="audio")
    check(int(audio["sample_rate"])==RATE and abs(float(audio["duration"])-report["seconds"])<=1/report["fps"],
          "the encoded audio differs from the mastered clock")
    measured=measurement(output)
    report["encoded"]={**measured,"codec":audio["codec_name"],"fullDecode":"passed","pictureDigest":digest}
    gates={**report["gate"],"encodedLoudness":abs(measured["lufs"]-report["targetLufs"])<=.5,
           "encodedTruePeak":measured["truePeakDbtp"]<=-1.0}
    report["gate"]={**gates,"pass":all(gates.values())}
    save(out/"loudness-report.json",report)
    captions=picture.with_name("captions.srt")
    if captions.is_file():
        (out/"captions.srt").write_bytes(captions.read_bytes())
    check(report["gate"]["pass"],f"encoded master checks failed; inspect {out/'loudness-report.json'}")


def reference(full, voice, background, out):
    a,b=decode(voice),decode(background)
    n=min(len(a),len(b))
    check(abs(len(a)-len(b))<=RATE//12 and n>=RATE,"reference stems must share the same clock")
    block=RATE*2//5
    marks=np.arange(0,n-block+1,RATE//5)
    vocal=blocks(a[:n],marks,block)
    bed=blocks(b[:n],marks,block)
    hot=vocal>-30
    check(np.any(hot),"no active voice windows in the reference stems")
    balance=vocal[hot]-bed[hot]
    out.mkdir(parents=True,exist_ok=False)
    save(out/"reference.json",{"media":full.name,"master":measurement(full),
                               "seconds":n/RATE,"activeSpeechWindows":int(np.count_nonzero(hot)),
                               "medianVoiceMinusBackgroundDb":round(float(np.median(balance)),2),
                               "lowerDecileVoiceMinusBackgroundDb":round(float(np.quantile(balance,.1)),2),
                               "stemOrigin":"Caller supplied. Separation artefacts can affect the comparison."})
