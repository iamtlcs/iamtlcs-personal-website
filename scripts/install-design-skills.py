"""Install the pinned design skills locally, without global hooks or npm dependencies."""

from hashlib import sha256
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlopen
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1] / ".agents" / "skills"
SKILLS = [
    ("impeccable", "pbakaus/impeccable", ".agents/skills/impeccable",
     "637e3adaa1adc72a38bbb80c82e1f200f239ceec",
     "7b447a8941254912d969c361b4e002038e62133247d4cc8b5e0edfeb5a52fb6b"),
    ("design-taste-frontend", "Leonxlnx/taste-skill", "skills/taste-skill",
     "952435f63acece7d2fcb4b4d3c1786c1c43603e0",
     "19e245a1501003091bdecc4647f05c51bef1e35e87b3966d858c848bd5342155"),
]


def install(name, repo, directory, revision, digest):
    dest = ROOT / name
    if dest.exists():
        if not (dest / "SKILL.md").is_file():
            raise RuntimeError(f"Incomplete skill at {dest}. Move it aside before installing.")
        print(f"Keeping existing {name} at {dest}")
        return
    with urlopen(f"https://codeload.github.com/{repo}/zip/{revision}", timeout=90) as response:
        data = response.read()
    if sha256(data).hexdigest() != digest:
        raise RuntimeError(f"Checksum mismatch for {name}")
    with ZipFile(BytesIO(data)) as archive, TemporaryDirectory(dir=ROOT) as temp:
        base = archive.namelist()[0]
        prefix = base + directory + "/"
        for entry in archive.infolist():
            if entry.filename.startswith(prefix):
                file = Path(archive.extract(entry, temp))
                if entry.external_attr >> 16 & 0o111 and file.is_file():
                    file.chmod(0o755)
        skill = Path(temp) / prefix
        (skill / "LICENSE").write_bytes(archive.read(base + "LICENSE"))
        assert (skill / "SKILL.md").is_file()
        skill.rename(dest)
    print(f"Installed {name} at {dest}")


if __name__ == "__main__":
    ROOT.mkdir(parents=True, exist_ok=True)
    for spec in SKILLS:
        install(*spec)
