"""Mix frame-locked narration, ambience and effects, then measure the decoded master."""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt

from story import RATE, check, load, save


def decode(path):
    p=subprocess.run(["ffmpeg","-v","error","-nostdin","-i",str(path),"-vn","-f","f32le",
                      "-ac","2","-ar",str(RATE),"-"],capture_output=True,check=True)
    return np.frombuffer(p.stdout,dtype="<f4").reshape(-1,2).copy()


def meter(path,filters):
    p=subprocess.run(["ffmpeg","-hide_banner","-nostdin","-i",str(path),"-af",filters,
                      "-f","null","-"],capture_output=True,text=True,check=True)
    match=re.search(r'\{\s*"input_i".*?\}',p.stderr,re.S)
    if not match:
        raise ValueError(f"unable to meter {path}")
    return json.loads(match[0])


def db(signal):
    return float(20*np.log10(max(1e-8,np.sqrt(np.mean(signal**2,dtype=np.float64)))))


def mix(args):
    cues=load(args.narration/"timing.json")
    fps,total=cues["fps"],cues["totalFrames"]
    check(type(fps) is int and 1<=fps<=120 and type(total) is int and 0<total<=fps*3600,
          "invalid narration length")
    n=round(total*RATE/fps)
    def stem(path,level,voice=False):
        x=decode(path) if path else np.zeros((0,2),dtype=np.float32)
        if voice and abs(len(x)-n)>1:
            raise ValueError("voice.wav does not match the narration timeline")
        if len(x)>n+math.ceil(RATE/fps):
            raise ValueError(f"{path} extends beyond the narration timeline")
        check(np.isfinite(x).all(),"audio contains invalid samples")
        return np.pad(x[:n],((0,max(0,n-len(x))),(0,0)))*10**(level/20)
    voice=stem(args.narration/"voice.wav",args.voice_db,voice=True)
    # Clear rumble and take-drift while keeping the original narration performance.
    voice=sosfilt(butter(2,70,btype="highpass",fs=RATE,output="sos"),voice,axis=0).astype(np.float32)
    peak_measure=np.max(np.abs(voice))
    check(peak_measure>.001,"narration contains no audible signal")
    energy=np.sqrt(np.maximum(0,uniform_filter1d(np.mean(voice**2,axis=1),int(RATE*.028))))
    onset=np.clip((energy-peak_measure*.015)/(peak_measure*.055),0,1)
    # Follow the speech for intelligibility. Expand into short word gaps so the bed stays steady.
    presence=uniform_filter1d(maximum_filter1d(onset,int(RATE*.15)),int(RATE*.25))
    bed=stem(args.bed,args.bed_db)*(1-.73*presence[:,None])
    effects=stem(args.effects,args.fx_db)*(1-.40*presence[:,None])
    mixed=voice+bed+effects
    windows=[]
    step=RATE//5
    for i in range(0,n-2*step,step):
        sl=slice(i,i+2*step)
        if float(np.mean(onset[sl]))>.4:
            windows.append((round(i/RATE,2),db(voice[sl])-db((bed+effects)[sl])))
    flags=[{"at":t,"foregroundDb":round(m,2)} for t,m in windows if m<args.margin]
    check(bool(windows),"no voiced windows detected to check masking")
    if args.out.exists():
        raise ValueError(f"choose a fresh output directory: {args.out}")
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.out.parent) as tmp:
        root=Path(tmp)
        take=root/"mix.wav"
        wavfile.write(take,RATE,mixed.astype(np.float32))
        target=f"loudnorm=I={args.lufs}:TP={args.peak}:LRA=9"
        m=meter(take,target+":print_format=json")
        second=target+(
            f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
            f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        stage=root/"done"
        stage.mkdir()
        master=stage/"master.flac"
        subprocess.run(["ffmpeg","-v","error","-nostdin","-i",str(take),"-af",second,"-ar",str(RATE),
                        "-c:a","flac","-sample_fmt","s16",str(master)],check=True)
        final=meter(master,"loudnorm=print_format=json")
        check(abs(len(decode(master))-n)<=1,"master duration changed during encoding")
        save(stage/"report.json",{"engine":cues["engine"],"seconds":total/fps,"maskedWindows":flags,
             "speechWindows":len(windows),"requiredMarginDb":args.margin,
             "minimumVoiceMarginDb":round(min(m for _,m in windows),2),
             "integratedLufs":float(final["input_i"]),"truePeakDbtp":float(final["input_tp"])})
        stage.rename(args.out)
    print(f"{len(windows)} speech windows checked, {len(flags)} within {args.margin:g} dB · {args.out}")


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("narration",type=Path)
    parser.add_argument("--out",type=Path,required=True)
    parser.add_argument("--bed",type=Path)
    parser.add_argument("--effects",type=Path)
    for name,value in (("lufs",-16),("peak",-1.6),("margin",6),("voice-db",0),("bed-db",0),("fx-db",0)):
        parser.add_argument("--"+name,type=float,default=value)
    args=parser.parse_args()
    try:
        check(all(math.isfinite(x) for x in (args.lufs,args.peak,args.margin,args.voice_db,args.bed_db,args.fx_db)),
              "all mix arguments must be finite")
        check(-35<=args.lufs<=-10 and -12<=args.peak<=0 and 0<=args.margin<=30,"invalid loudness or margin target")
        mix(args)
    except (ValueError,TypeError,KeyError,OSError,subprocess.CalledProcessError) as exc:
        parser.exit(2,f"Narration mix: {exc}\n")


if __name__=="__main__":
    main()
