"""Check a short's story plan, lock narration, or conform a scene plan to the read."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import tempfile
import textwrap
from urllib.parse import urlsplit

ROLES = ("hook","setup","problem","escalation","turn","choice","reveal","closing")
LINKS = {"but","because","so"}
RATE = 48000


def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def save(path,data):
    path.write_text(json.dumps(data,indent=2,ensure_ascii=False)+"\n",encoding="utf-8",newline="\n")


def check(ok,message):
    if not ok:
        raise ValueError(message)


def integer(n,lo,hi):
    return type(n) is int and lo<=n<=hi


def words(text):
    return re.findall(r"\b[\w]+(?:[’'-][\w]+)*\b",text)


def named(value):
    return isinstance(value,str) and bool(value.strip())


def validate(story):
    check(story.get("profile") in ("hypothetical","true-short"),"choose hypothetical or true-short")
    for key in ("title","question","openingImage","payoffImage","premise"):
        check(named(story.get(key)),f"set {key}")
    check(story["openingImage"]!=story["payoffImage"],"the final image needs a visible change")
    if story["profile"]=="hypothetical":
        check(named(story.get("rule")),"state the one fictional rule")
    check(integer(story.get("fps"),1,120),"use an integer fps between 1 and 120")
    for key in ("leadMs","tailMs"):
        check(integer(story.get(key,0),0,10000),f"{key} must be 0..10000")
    facts={}
    for fact in story.get("facts",[]):
        key=fact["id"]
        check(named(key) and key not in facts,"give each claim a distinct id")
        status=fact.get("status")
        check(status in ("verified","disputed","dramatized","hypothetical"),f"invalid status for {key}")
        check(named(fact.get("claim")),f"write out the claim for {key}")
        urls=[urlsplit(url) for url in fact.get("sources",[])]
        if status=="verified":
            hosts={url.hostname.removeprefix("www.") for url in urls if url.scheme=="https" and url.hostname}
            check(len(hosts)>=2,f"{key} needs two independent sources before claiming verification")
        facts[key]=fact
    order=[]
    ids=set()
    beats=story.get("beats",[])
    check(len(beats)>=3,"include an opening, turn or reveal, and closing")
    for i,beat in enumerate(beats):
        key=beat["id"]
        check(isinstance(key,str) and re.fullmatch(r"[a-z][a-z0-9-]*",key) and key not in ids,
              "each beat needs a distinct slug")
        ids.add(key)
        role=beat.get("role")
        check(role in ROLES,f"{key} has an unknown role")
        order.append(ROLES.index(role))
        check(beat.get("link") in ({"start"} if not i else LINKS),f"{key} needs a causal link from the prior beat")
        for field in ("line","picture","read"):
            check(named(beat.get(field)),f"{key} needs a {field}")
        if "say" in beat:
            check(named(beat["say"]),f"{key} needs spoken text for its pronunciation override")
        if i<len(beats)-1:
            check(named(beat.get("opens")),f"{key} needs a reason to watch the next beat")
        speed=beat.get("speed",1)
        check(type(speed) in (float,int) and math.isfinite(speed) and .65<=speed<=1.35,
              f"{key} speed must be from 0.65 to 1.35")
        check(integer(beat.get("pauseMs",0),0,5000),f"{key} pause must be 0..5000 milliseconds")
        for ref in beat.get("claims",[]):
            check(ref in facts,f"{key} cites unknown claim {ref}")
            if facts[ref]["status"]!="verified":
                check(named(beat.get("framing")),f"{key} needs an on-air qualification for {ref}")
    check(order==sorted(order) and order.count(0)==order.count(len(ROLES)-1)==1,
          "put a hook first, ordered beats in the middle, and a closing last")
    check(ROLES.index("reveal") in order or ROLES.index("turn") in order,"the story needs a turn or reveal")
    if story["profile"]=="true-short":
        verified={key for key,f in facts.items() if f["status"]=="verified"}
        check(any(verified.intersection(beat.get("claims",[])) for beat in beats if beat["role"] in ("turn","reveal")),
              "the true-story turn or reveal needs a verified claim")
    return {"title":story["title"],"beats":len(beats),"words":sum(len(words(b["line"])) for b in beats),
            "profile":story["profile"],"verifiedClaims":sum(f["status"]=="verified" for f in facts.values())}


def fingerprint(story):
    return hashlib.sha256(json.dumps(story,sort_keys=True,ensure_ascii=False).encode("utf-8")).hexdigest()


def narrate(story,args):
    import numpy as np
    from scipy.io import wavfile
    from scipy.signal import resample_poly
    if args.take_dir:
        check(not args.model and not args.voices,"choose recorded takes or a local voice model")
        engine="recorded takes"
        def take(beat):
            rate,signal=wavfile.read(args.take_dir/(beat["id"]+".wav"))
            if signal.dtype.kind in "iu":
                bits=signal.dtype.itemsize*8
                offset=1 if signal.dtype.kind=="u" else 0
                signal=signal.astype(np.float32)/(2**(bits-1))-offset
            return signal if signal.ndim==1 else signal.mean(axis=1), rate
    else:
        check(args.model and args.voices,"supply --take-dir or both --model and --voices")
        from kokoro_onnx import Kokoro
        voice=Kokoro(str(args.model),str(args.voices))
        engine="Kokoro "+args.voice
        def take(beat):
            return voice.create(beat.get("say",beat["line"]),voice=args.voice,lang=args.lang,
                                speed=beat.get("speed",1),sentence_pause=.27,clause_pause=.12)
    if args.out.exists():
        raise ValueError(f"choose a fresh output directory: {args.out}")
    args.out.parent.mkdir(parents=True,exist_ok=True)
    fps=story["fps"]
    sample=lambda f: round(f*RATE/fps)
    to_frames=lambda milliseconds: math.ceil(milliseconds*fps/1000)
    cursor=0
    pieces=[]
    timing=[]
    for i,beat in enumerate(story["beats"]):
        signal,rate=take(beat)
        signal=np.asarray(signal,np.float32)
        check(signal.ndim==1 and len(signal)>0 and np.isfinite(signal).all(),beat["id"]+" has invalid narration")
        nominal_peak=float(np.max(np.abs(signal)))
        hot=np.flatnonzero(np.abs(signal)>max(.0009,nominal_peak*.009))
        check(hot.size>0,beat["id"]+" is silent")
        a=max(0,int(hot[0])-round(rate*.045))
        z=min(len(signal),int(hot[-1])+round(rate*.075)+1)
        div=math.gcd(RATE,rate)
        speech=resample_poly(signal[a:z],RATE//div,rate//div)
        start=cursor+(to_frames(story.get("leadMs",0)) if i==0 else 0)
        voice_end=start+math.ceil(len(speech)*fps/RATE)
        pad=beat.get("pauseMs",0)+(story.get("tailMs",0) if i==len(story["beats"])-1 else 0)
        end=voice_end+to_frames(pad)
        chunk=np.zeros(sample(end)-sample(cursor),dtype=np.float32)
        offset=sample(start)-sample(cursor)
        chunk[offset:offset+len(speech)]=speech
        pieces.append(chunk)
        timing.append({"id":beat["id"],"from":cursor,"to":end,"speechFrom":start,
                       "speechTo":voice_end,"line":beat["line"]})
        cursor=end
    with tempfile.TemporaryDirectory(dir=args.out.parent) as tmp:
        stage=Path(tmp)/"done"
        stage.mkdir()
        wavfile.write(stage/"voice.wav",RATE,np.concatenate(pieces))
        save(stage/"timing.json",{"fps":fps,"totalFrames":cursor,"engine":engine,
                                  "sha256":fingerprint(story),"beats":timing})
        stage.rename(args.out)
    print(f"{engine} · {cursor/fps:.2f} seconds · {args.out}")


def conform(story,args):
    timing=load(args.timing)
    draft=load(args.draft)
    check(timing["sha256"]==fingerprint(story),"narration was built from a different story revision")
    check(timing["fps"]==draft["fps"]==story["fps"],"story, voice and film must use the same fps")
    cue_rows=timing["beats"]
    order=[s["id"] for s in draft["shots"]]
    check(order==[b["id"] for b in story["beats"]]==[b["id"] for b in cue_rows],
          "shot ids must match the locked beat order")
    cursor=0
    captions=[]
    for cue,shot in zip(cue_rows,draft["shots"]):
        start,end=cue["speechFrom"],cue["speechTo"]
        check(cursor==cue["from"] and cursor<=start<end<=cue["to"],"misaligned narration timing")
        frames=cue["to"]-cursor
        key=shot.pop("keyRatio",.55)
        check(type(key) in (int,float) and 0<=key<=1,"use a keyRatio from 0 to 1")
        shot.update(frames=frames,key=round(key*(frames-1)))
        captions.append({"from":start,"to":end,"text":textwrap.fill(cue["line"],width=44)})
        cursor=cue["to"]
    check(cursor==timing["totalFrames"],"narration frame count differs from the timeline")
    if args.out.exists():
        raise ValueError(f"choose a fresh plan path: {args.out}")
    draft["captions"]=captions
    save(args.out,draft)
    print(f"{len(order)} shots at {cursor} frames · {args.out}")


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    subs=parser.add_subparsers(dest="command",required=True)
    for name in ("validate","narrate","conform"):
        cmd=subs.add_parser(name)
        cmd.add_argument("story",type=Path)
        if name!="validate":
            cmd.add_argument("--out",type=Path,required=True)
        if name=="narrate":
            cmd.add_argument("--take-dir",type=Path)
            cmd.add_argument("--model",type=Path)
            cmd.add_argument("--voices",type=Path)
            cmd.add_argument("--voice",default="af_heart")
            cmd.add_argument("--lang",default="en-us")
        if name=="conform":
            cmd.add_argument("--timing",type=Path,required=True)
            cmd.add_argument("--draft",type=Path,required=True)
    args=parser.parse_args()
    try:
        story=load(args.story)
        report=validate(story)
        if args.command=="validate":
            print(json.dumps(report,indent=2,ensure_ascii=False))
        elif args.command=="narrate":
            narrate(story,args)
        else:
            conform(story,args)
    except (ValueError,TypeError,KeyError,OSError) as exc:
        parser.exit(2,f"Story studio: {exc}\n")


if __name__=="__main__":
    main()
