"""The whole path of a 3D asset in one small scene. Copy it to start a game.

Usage: python scripts/art/example.py <step> <output>
Steps: preview, room, pot and around. Then pack.py brings the files under the limits.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from kit import *

MODE, OUT = sys.argv[1], Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
start()

# The camera of the game comes first. Everything is built and lit for it.
EYE, LOOK, FOV = (0, -0.75, 0.52), (0, 0.02, 0.05), 40
# With `node scripts/art/fetch.mjs texture oak_veneer_01` the wood is real.
OAK = Path("build/sources/texture/oak_veneer_01")
WOOD = material("wood", color=(0.42, 0.24, 0.12), rough=0.55, tex=OAK if OAK.exists() else None, tint=(0.8, 0.62, 0.46))
WALL = material("wall", color=(0.72, 0.6, 0.44), rough=0.9)
CLAY = material("clay", color=(0.2, 0.36, 0.3), rough=0.3)
BRASS = material("brass", color=(0.72, 0.47, 0.17), rough=0.28, metal=1.0)

box("table", (0.9, 0.7, 0.04), (0, 0, -0.02), WOOD, 0.008)
box("back", (1.6, 0.04, 1.2), (0, 0.5, 0.4), WALL, 0)
# The pot stays open, and the lid is a piece of its own.
lathe("pot", [(0, 0), (0.05, 0), (0.075, 0.04), (0.07, 0.09), (0.055, 0.11), (0.05, 0.11), (0.064, 0.085), (0.068, 0.04), (0, 0.012)], (0, 0, 0), CLAY, group="pot", caps=False)
lathe("lid", [(0, 0.106), (0.06, 0.106), (0.061, 0.112), (0.03, 0.124), (0, 0.127)], (0, 0, 0), CLAY, group="pot", caps=False)
lathe("knob", [(0.004, 0.124), (0.005, 0.13), (0.012, 0.137), (0.01, 0.147), (0, 0.15)], (0, 0, 0), BRASS, group="pot", seg=24)

world()
light("window", "AREA", (-0.9, -0.2, 0.9), (0, 0, 0), 12, (1.0, 0.86, 0.68), 0.5)
light("fill", "AREA", (0.8, -0.9, 0.7), (0, 0, 0), 3, (0.8, 0.88, 1.0), 0.8)
camera(EYE, LOOK, FOV)

if MODE == "preview":
    preview(OUT / "preview.png")
elif MODE == "room":
    # The pot can leave, so the room is lit without it.
    for o in meshes("pot"):
        o.hide_render = True
    own = meshes("room")
    cull(own, own, [EYE, (-0.05, *EYE[1:]), (0.05, *EYE[1:])])
    lit(join(own, "room"), OUT, 512, 96)
elif MODE == "pot":
    for o in meshes("room"):
        o.hide_render = True
    body = join([D.objects["pot"]], "body")
    lid = join([D.objects["lid"], D.objects["knob"]], "lid")
    # Baked shut, the inside would be black. Off, each one is shaded alone.
    lid.location.z += 1
    paint([body, lid], "pot", OUT, 512)
    lid.location.z -= 1
    pivot(lid, (0, 0, 0.106))
    export([body, lid], OUT / "pot.glb")
elif MODE == "around":
    for o in meshes("pot"):
        o.hide_render = True
    panorama((0, 0, 0.06), OUT / "around.png")
else:
    sys.exit(__doc__)
