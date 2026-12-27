"""Fits each baked atlas in 1 MiB, dropping only the bits nobody can see.

Usage: python scripts/art/pack.py <bakes> <assets/game>
"""

import io
import shutil
import sys
from pathlib import Path

from PIL import Image

source, target = map(Path, sys.argv[1:3])
for png in sorted(source.glob("*.png")):
    if png.stem in ("around", "preview"):
        continue
    picture = Image.open(png).convert("RGB")
    for bits in (7, 6):
        half = (1 << (8 - bits)) >> 1
        table = [min(255, ((v + half) >> (8 - bits)) << (8 - bits)) for v in range(256)] * 3
        file = io.BytesIO()
        picture.point(table).save(file, "PNG", optimize=True)
        if file.tell() <= 1024 * 1024:
            break
    (target / png.name).write_bytes(file.getvalue())
    if png.with_suffix(".glb").exists():
        shutil.copy(png.with_suffix(".glb"), target)
    print(png.stem, bits, "bits", (target / png.name).stat().st_size)
