"""Rebuild The Midnight Return's original stereo score from its edit clock."""
import json
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

studio = Path(__file__).resolve().parents[1] / "studio"
plan = json.loads((studio / "src/episodes/midnight-return/plan.json").read_text(encoding="utf-8"))
fps, rate = plan["fps"], 48000
duration = sum(s["frames"] for s in plan["shots"]) / fps
t = np.arange(round(duration * rate)) / rate
mix = np.zeros((len(t), 2))
rng = np.random.default_rng(108)


def voice(frame, hz, decay, gain, pan=.5, color=1):
    s = np.maximum(0, t-frame/fps)
    ph = s*hz*2*np.pi
    struck = np.sin(ph) + .21*color*np.sin(ph*2.013)*np.exp(-2*s) + .11*color*np.sin(ph*3.1)*np.exp(-8*s)
    spread = np.array([np.sqrt(1-pan), np.sqrt(pan)])
    mix[:] += (struck*(1-np.exp(-s*95))*np.exp(-s/decay)*gain)[:, None]*spread


def foley(frame, span, gain, lag, pan=.5):
    samples = round(span*rate)
    start = round(frame/fps*rate)
    samples = min(len(t)-start,samples)
    elapsed = np.arange(samples)/rate
    noise = rng.normal(0,1,samples+lag)
    window = np.cumsum(noise)
    filtered = (window[lag:]-window[:-lag])/np.sqrt(lag)
    envelope = (1-np.exp(-elapsed*130))*np.exp(-elapsed/span*3.8)
    mix[start:start+samples] += (filtered*gain*envelope)[:,None]*[1-pan,pan]


for frame,hz,pan in [(14,261.63,.43),(27,392,.6),(60,329.63,.58),(95,293.66,.35),(124,349.23,.56),
                     (151,440,.65),(220,659.25,.52),(232,880,.57),(275,207.65,.43),(320,311.13,.53),
                     (395,523.25,.48),(409,659.25,.51),(425,783.99,.64),(483,392,.47),
                     (512,523.25,.37),(522,659.25,.58)]:
    voice(frame,hz,.62,.074,pan)
for frame in [40,51,78,87,96,104,113,121,130,138,147,155,164,293,305,314,322,467,477,487,497,506]:
    foley(frame,.12,.064,6,.35+(frame%7)*.045)
for frame,note in [(19,96),(222,236),(234,170),(395,123),(513,150)]:
    voice(frame,note,.16,.12,.49,color=.65)
for frame,span,volume,lag in [(233,.48,.12,55),(287,.51,.10,72),(312,.45,.071,68),
                             (394,.23,.17,30),(507,.32,.11,54)]:
    foley(frame,span,volume,lag)
for frame,notes in [(0,[65.41,98]),(170,[73.42,110]),(270,[55,82.41]),(395,[65.41,98,130.81])]:
    for i,note in enumerate(notes):
        voice(frame+i*4,note,2.4,.046,.33+i*.15,color=.42)
mix *= (np.clip(t/.10,0,1)*np.clip((duration-t)/.72,0,1))[:,None]

out = studio / "public" / plan["audio"]
out.parent.mkdir(exist_ok=True, parents=True)
with tempfile.TemporaryDirectory() as tmp:
    raw = Path(tmp)/"source.wav"
    with wave.open(str(raw),"wb") as w:
        w.setparams((2,2,rate,0,"NONE","not compressed"))
        w.writeframes((mix/max(.01,np.abs(mix).max())*27000).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(raw),"-af","loudnorm=I=-15:LRA=10:TP=-1.8",
                    "-ar",str(rate),"-compression_level","8",str(out)],check=True)
print(out)
