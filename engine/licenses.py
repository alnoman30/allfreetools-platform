"""Writes public/licenses.txt: the licenses of everything that ends up in the engines.

Run it after adding or updating a Rust crate: python3 engine/licenses.py
"""

import json
import pathlib
import subprocess

here = pathlib.Path(__file__).parent
packages = {}
for crate in (here, here / "qr", here / "upscale"):
    data = json.loads(subprocess.check_output(["cargo", "metadata", "--format-version=1", "--filter-platform=wasm32-unknown-unknown"], cwd=crate))
    tree = subprocess.check_output(["cargo", "tree", "--edges=normal", "--target=wasm32-unknown-unknown", "--prefix=none", "--format={p}"], cwd=crate, text=True)
    used = {tuple(line.replace(" v", " ").split()[:2]) for line in tree.splitlines() if line.strip()}
    for package in data["packages"]:
        if package["source"] and (package["name"], package["version"]) in used:
            packages[package["name"], package["version"]] = package

out = ["Software used by the image tools of this site\n"]
extra = here / "licenses"
for path in sorted(extra.glob("*.txt")):
    out.append(f"{'=' * 80}\n{path.stem}\n{'=' * 80}\n\n{path.read_text().strip()}\n")
for (name, version), package in sorted(packages.items()):
    folder = pathlib.Path(package["manifest_path"]).parent
    # Where there is a choice, MIT is the one we use.
    texts = sorted(p for p in folder.iterdir() if p.is_file() and p.name.upper().startswith(("LICENSE", "LICENCE", "COPYING", "UNLICENSE")))
    chosen = [p for p in texts if "MIT" in p.name.upper()] or texts
    body = "\n\n".join(p.read_text(errors="replace").strip() for p in chosen) or f"License: {package['license']}\nAuthors: {', '.join(package['authors']) or 'see the repository'}"
    out.append(f"{'=' * 80}\n{name} {version}  ({package['license']})\n{package['repository'] or ''}\n{'=' * 80}\n\n{body}\n")
(here.parent / "public/licenses.txt").write_text("\n".join(out))
print(len(packages), "crates:", sorted({p["license"] or "?" for p in packages.values()}))
print("without a text:", [n for (n, v), p in packages.items() if not any(x.name.upper().startswith(("LICEN", "COPYING", "UNLICENSE")) for x in pathlib.Path(p["manifest_path"]).parent.iterdir())])
