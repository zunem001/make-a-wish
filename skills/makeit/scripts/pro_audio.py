"""Mark the frame, score the music, prepare dialogue, mix, and verify delivery."""
import argparse
from pathlib import Path
import subprocess

from audio_finish import deliver, mix, reference
from audio_score import render_cues, render_score


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest="command",required=True)
    for kind in ("cues","score","mix","deliver","reference"):
        cmd=sub.add_parser(kind)
        cmd.add_argument("--out",type=Path,required=True)
        if kind in ("cues","score"):
            cmd.add_argument("design",type=Path)
            cmd.add_argument("--plan",type=Path,required=True)
        if kind=="cues":
            cmd.add_argument("--library",type=Path,default=Path(__file__).resolve().parents[1]/"audio/library")
        if kind=="mix":
            cmd.add_argument("narration",type=Path)
            cmd.add_argument("--bed",type=Path,required=True)
            cmd.add_argument("--fx",type=Path,required=True)
            cmd.add_argument("--lufs",type=float,default=-14)
            cmd.add_argument("--ceiling",type=float,default=-1.7)
            cmd.add_argument("--duck-db",type=float,default=8.8)
            cmd.add_argument("--effect-db",type=float,default=0)
        if kind=="deliver":
            cmd.add_argument("picture",type=Path)
            cmd.add_argument("--mix",type=Path,required=True)
        if kind=="reference":
            cmd.add_argument("media",type=Path)
            cmd.add_argument("--voice",type=Path,required=True)
            cmd.add_argument("--background",type=Path,required=True)
    args=parser.parse_args()
    try:
        if args.command=="cues":
            render_cues(args.design,args.plan,args.library,args.out)
        elif args.command=="score":
            render_score(args.design,args.plan,args.out)
        elif args.command=="mix":
            mix(args.narration,args.bed,args.fx,args.out,args.lufs,args.ceiling,args.duck_db,args.effect_db)
        elif args.command=="deliver":
            deliver(args.picture,args.mix,args.out)
        elif args.command=="reference":
            reference(args.media,args.voice,args.background,args.out)
        print(args.out)
    except (ValueError,TypeError,KeyError,OSError,StopIteration,subprocess.CalledProcessError) as exc:
        detail=getattr(exc,"stderr",None)
        if isinstance(detail,bytes):
            detail=detail.decode(errors="replace").strip()
        parser.exit(2,f"Pro audio: {detail or exc}\n")


if __name__=="__main__":
    main()
