"""Copy the portable studio into a writable project without local runtime files."""
import argparse
from pathlib import Path
import shutil
import tempfile

SKILL=Path(__file__).resolve().parents[1]
OMIT=shutil.ignore_patterns("node_modules","out",".git",".cache","__pycache__","*.pyc",".env",".env.*")


def create(source, dest):
    dest=dest.expanduser().absolute()
    if dest.resolve().is_relative_to(source.resolve()):
        raise ValueError(f"Choose a writable project outside the packaged skill: {source}")
    if dest.exists() or dest.is_symlink():
        raise ValueError(f"Destination already exists: {dest}")
    dest.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        stage=Path(tmp)/"studio"
        shutil.copytree(source,stage,ignore=OMIT)
        stage.rename(dest)
    return dest


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination",type=Path)
    try:
        print(create(SKILL,parser.parse_args().destination))
    except (ValueError,OSError) as exc:
        parser.exit(2,f"Make a Wish: {exc}\n")
