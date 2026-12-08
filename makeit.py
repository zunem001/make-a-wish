"""Install Make a Wish or submit a /makeit brief to an installed Codex CLI."""
import argparse
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT=Path(__file__).resolve().parent
SKILL=ROOT/"skills/makeit"
sys.path.insert(0,str(SKILL/"scripts"))
from workspace import OMIT, create


def inventory(root):
    result={}
    for folder,dirs,files in os.walk(root):
        names=OMIT(folder,dirs+files)
        dirs[:]=[d for d in dirs if d not in names]
        for item in files:
            if item not in names:
                path=Path(folder)/item
                digest=hashlib.sha256(path.read_bytes()).digest()
                result[path.relative_to(root)]=digest
    return result


def install(args):
    home=(args.project or Path.home()).expanduser().resolve()
    opencode=(home/".opencode" if args.project
              else Path(os.environ.get("XDG_CONFIG_HOME") or home/".config")/"opencode")
    targets={"codex":home/".agents/skills/makeit","claude":home/".claude/skills/makeit",
             "opencode":opencode/"skills/makeit"}
    selected=list(targets) if args.agent=="all" else [args.agent]
    wanted=inventory(SKILL)
    work=[]
    for host in selected:
        path=targets[host]
        if path.exists() or path.is_symlink():
            if not path.is_dir() or inventory(path)!=wanted:
                raise ValueError(f"An existing install differs at {path}. Move it aside before updating.")
        else:
            work.append((host,path))
    command=opencode/"commands/makeit.md"
    text=(ROOT/".opencode/commands/makeit.md").read_text(encoding="utf-8")
    if "opencode" in selected and (command.exists() or command.is_symlink()):
        if not command.is_file() or command.read_text(encoding="utf-8")!=text:
            raise ValueError(f"An OpenCode command already exists at {command}. Move it aside before updating.")
    for host,dest in work:
        create(SKILL,dest)
    if "opencode" in selected and not command.exists():
        command.parent.mkdir(parents=True,exist_ok=True)
        with command.open("x",encoding="utf-8",newline="\n") as file:
            file.write(text)
    for host in selected:
        print(f"{host} {targets[host]}")
    if "opencode" in selected:
        print(f"/makeit {command}")


def submit(argv):
    request=" ".join(argv).strip()
    name,_,brief=request.partition(" ")
    if name!="/makeit" or not brief.strip():
        raise ValueError("pass /makeit followed by a creative brief")
    cli=shutil.which("codex.cmd" if os.name=="nt" else "codex") or shutil.which("codex")
    if not cli:
        raise ValueError("the terminal launcher needs an installed, signed-in Codex CLI")
    text=f"Use the makeit skill at {SKILL/'SKILL.md'}. Produce the requested deliverables in this project.\n\n{brief}\n"
    return subprocess.run([cli,"exec","--skip-git-repo-check","--sandbox","workspace-write","-"],
                          input=text.encode("utf-8")).returncode


def main(argv):
    if argv and argv[0].startswith("/makeit"):
        return submit(argv)
    parser=argparse.ArgumentParser(description=__doc__,epilog='Terminal example: python makeit.py "/makeit TEST a paper short about a broken compass"')
    sub=parser.add_subparsers(dest="command")
    setup=sub.add_parser("install")
    setup.add_argument("--agent",choices=("all","codex","claude","opencode"),default="all")
    setup.add_argument("--project",type=Path,help="install in this project instead of your user skills folders")
    args=parser.parse_args(argv)
    if args.command=="install":
        install(args)
    else:
        parser.print_help()
    return 0


if __name__=="__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except (ValueError,OSError) as exc:
        sys.exit(f"Make a Wish: {exc}")
