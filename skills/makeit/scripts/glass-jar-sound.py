"""Make original surf, felt tones, a distant bell and jar sounds for the locked read."""
import argparse
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

from story import RATE, load

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("timing",type=Path)
parser.add_argument("--out",type=Path,required=True)
args=parser.parse_args()
clock=load(args.timing)
beats={b["id"]:b for b in clock["beats"]}
fps=clock["fps"]
duration=clock["totalFrames"]/fps
t=np.arange(round(RATE*duration))/RATE
rng=np.random.default_rng(10834)


def cue(shot,p=0):
    b=beats[shot]
    return (b["from"]+p*(b["to"]-b["from"]))/fps


def ramp(start,end):
    x=np.clip((t-start)/(end-start),0,1)
    return x*x*(3-2*x)


def band(lo,hi):
    return sosfilt(butter(2,[lo,hi],fs=RATE,btype="bandpass",output="sos"),rng.normal(size=(len(t),2)),axis=0)


def placed(track,mono,pan):
    track[:] += mono[:,None]*[np.sqrt(1-pan),np.sqrt(pan)]


def felt(track,at,hz,decay,gain,pan=.5,attack=.07):
    s=np.maximum(0,t-at)
    env=(1-np.exp(-s/attack))*np.exp(-s/decay)
    angle=2*np.pi*hz*s
    wave=np.sin(angle)+.23*np.sin(2.003*angle)*np.exp(-s*2)+.066*np.sin(3.017*angle)*np.exp(-s*8)
    placed(track,wave*env*gain,pan)


def chuckle(at,hz,gain,pan,bright=False):
    for i,delay in enumerate((0,.199,.388) if bright else (0,.26,.56)):
        s=np.maximum(0,t-at-delay)
        env=(1-np.exp(-s*28))*np.exp(-s/(.08 if bright else .10))
        phase=2*np.pi*(s*hz*(1+i*.012)+5*(1-np.exp(-s*7))/7)
        shape=np.sin(phase)+.46*np.sin(phase*2)+.32*np.sin(phase*3)+.15*np.sin(phase*4)
        placed(fx,(env*shape)*gain*(1-i*.20),pan)


bed=np.zeros((len(t),2))
fx=np.zeros_like(bed)
surf=band(88,770)*.027+band(820,2290)*.014
movement=.37+.63*(.5+.5*np.sin(t*.68-.3))**2
drop=ramp(cue("cost",.89),cue("open",.28))*(1-ramp(cue("turn",.32),cue("turn",.75)))
bed += surf*(movement*(1-.83*drop))[:,None]
score=np.zeros_like(bed)
for at,notes,volume in [
    (cue("jar",.20),[130.81,196,261.63,329.63],.024),
    (cue("pier",.38),[146.83,220,293.66,349.23],.020),
    (cue("rule",.58),[130.81,196,261.63,329.63],.022),
    (cue("dark",.18),[110,164.81,220],.017),
    (cue("bell",.45),[98,146.83,196],.019),
    (cue("turn",.82),[130.81,261.63,392],.019),
    (cue("dawn",.20),[130.81,196,293.66,329.63],.025),
]:
    for i,note in enumerate(notes):
        felt(score,at+i*.19,note,2.4+i*.22,volume*(.84 if i%2 else 1),.29+i*.145)
bed += score*(1-.97*drop)[:,None]
for p,hz in [(.22,698.46),(.32,783.99),(.57,1046.5)]:
    felt(fx,cue("jar",p),hz,.28,.045,.58,attack=.018)
chuckle(cue("jar",.77),141,.051,.56)
for p in (.09,.30,.51,.73,.92):
    at=cue("pier",p)
    foot=(ramp(at,at+.013)-ramp(at+.025,at+.12))*.046
    fx += band(125,910)*foot[:,None]
felt(fx,cue("dark",.33),98,.21,.091,.44,attack=.035)
felt(fx,cue("open",.43),927,.24,.048,.53,attack=.014)
for at,hz in [(cue("open",.54),554.37),(cue("open",.63),440),(cue("open",.76),329.63)]:
    felt(fx,at,hz,.29,.034,.57,attack=.028)
for i,(hz,vol) in enumerate([(199,.073),(371,.037),(563,.019),(793,.012)]):
    felt(fx,cue("turn",.43)+i*.004,hz,.8-i*.11,vol,.47+i*.04,attack=.019)
chuckle(cue("dawn",.69),263,.053,.59,bright=True)
felt(fx,cue("dawn",.76),698.46,.54,.049,.52,attack=.035)
tail=1-ramp(duration-.65,duration)
args.out.mkdir(parents=True,exist_ok=False)
for name,track in [("bed",bed),("effects",fx)]:
    wavfile.write(args.out/(name+".wav"),RATE,(track*tail[:,None]).astype(np.float32))
