"""Rebuild Upfall's original stereo score and effects from frame cues."""
import json
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

ROOT = Path(__file__).resolve().parents[1] / "studio"
plan = json.loads((ROOT / "src/episodes/upfall/plan.json").read_text(encoding="utf-8"))
fps, rate = plan["fps"], 48000
duration = sum(s["frames"] for s in plan["shots"]) / fps
t = np.arange(round(duration * rate)) / rate
rng = np.random.default_rng(1408)
phase = 2*np.pi*t
mix = np.column_stack([.04*np.sin(phase*55), .04*np.sin(phase*55+.16)])
noise = rng.normal(0, 1, (len(t), 2))
smooth = np.cumsum(noise,axis=0)
window = 110
smooth[window:] -= smooth[:-window].copy()
water = smooth*.0025


def strike(at, note, fade, gain, pan=.5, slide=0):
    s = np.maximum(0, t-at/fps)
    env = (1-np.exp(-s*160))*np.exp(-s/fade)
    phi = 2*np.pi*(note*s+slide*(1-np.exp(-s*5))/5)
    mono = env*gain*(np.sin(phi)+.23*np.sin(2.013*phi)*np.exp(-s*4)+.12*np.sin(3.91*phi)*np.exp(-s*12))
    mix[:,0] += mono*np.sqrt(1-pan)
    mix[:,1] += mono*np.sqrt(pan)


for f,n in [(22,329.63),(53,440),(95,293.66),(136,349.23),(183,220),(257,164.81),
            (302,220),(350,329.63),(384,440),(424,523.25),(451,659.25),(474,784),(547,440),(568,659.25)]:
    strike(f,n,.66,.095,.34+.32*((f%5)/4),slide=-22 if f in (22,547) else 0)
for f,n in [(267,670),(269,400),(284,210),(304,548)]:
    strike(f,n,.085,.12,.58,slide=70)
for f,n in [(416,130.81),(424,164.81),(432,196),(448,246.94)]:
    strike(f,n,1.9,.064,.43)
motion = np.clip((t-2.28)/.9,0,1)*np.clip((10.9-t)/3.2,0,1)
stream = np.clip((t-11)/1.9,0,1)*np.clip((17.8-t)/2.3,0,1)
mix += water*(.3+1.6*motion+1.15*stream)[:,None]
mix *= (np.clip(t/.22,0,1)*np.clip((duration-t)/.8,0,1))[:,None]

out = ROOT / "public" / plan["audio"]
out.parent.mkdir(exist_ok=True, parents=True)
with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp)/"source.wav"
    with wave.open(str(path),"wb") as w:
        w.setparams((2,2,rate,0,"NONE","not compressed"))
        w.writeframes((mix/max(.01,np.abs(mix).max())*27000).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(path),"-af","loudnorm=I=-15:LRA=10:TP=-1.8",
                    "-ar",str(rate),"-compression_level","8",str(out)],check=True)
print(out)
