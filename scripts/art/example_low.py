"""A low poly place with one piece to touch. Copy it to start a game.

Usage: python scripts/art/example_low.py <step> <output>
Steps: preview, place and box. Then pack.py brings the files under the limits.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from low import *

MODE, OUT = sys.argv[1], Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
start()

EYE, LOOK, FOV = (3.6, -7.4, 6.2), (0, 0, 0.3), 42
# Five colors and no more: ground, leaves, earth, stone and the one that calls
# the finger. The last appears only on what can be touched.
GRASS = ramp("grass", (0.2, 0.32, 0.12), (0.27, 0.39, 0.14), 0.05, -0.1)
LEAF = ramp("leaf", (0.045, 0.16, 0.12), (0.2, 0.36, 0.17), 1.5, 0.3)
FALL = ramp("fall", (0.55, 0.24, 0.07), (0.8, 0.45, 0.13), 1.1, 0.3)
EARTH = ramp("earth", (0.15, 0.09, 0.075), (0.36, 0.22, 0.14), 0, -0.9)
STONE = ramp("stone", (0.24, 0.25, 0.27), (0.5, 0.49, 0.46), 0.5)
BARK = material("bark", (0.2, 0.11, 0.07), 0.9)
CALL = material("call", (0.75, 0.09, 0.06), 0.6)

island("land", 1.75, 0.9, GRASS, EARTH, 4, grass=0.1)
for i, (x, y, h) in enumerate([(-1.05, 0.75, 1.75), (-0.5, 1.15, 1.35), (-1.35, 0.1, 1.1), (0.95, 1.0, 1.5)]):
    pine(f"pine {i}", h, (x, y, 0), LEAF, BARK, 20 + i)
bushy("maple", 1.15, (0.25, 0.85, 0), FALL, BARK, 5)
for i, (x, y, s) in enumerate([(1.25, 0.25, 0.5), (1.0, -0.1, 0.26), (-1.0, -0.75, 0.3)]):
    rock(f"stone {i}", (s, s * 0.85, s * 0.7), (x, y, 0), STONE, 40 + i)
# A path of flat stones points to the piece. Nothing else is in its way.
for i, (x, y) in enumerate([(0.15, -1.25), (0.0, -0.9), (0.1, -0.53)]):
    rock(f"step {i}", (0.34, 0.26, 0.04), (x, y, 0), STONE, 60 + i)

lathe("post", [(0.045, 0), (0.04, 0.5)], (0.05, -0.1, 0), BARK, group="box", seg=5)
box("case", (0.3, 0.42, 0.2), (0.05, -0.1, 0.58), CALL, 0, "box")
# A little longer than the case: two faces in the same place flicker.
lathe("roof", [(0.15, -0.225), (0.15, 0.225)], (0.05, -0.1, 0.68), CALL, axis="y", seg=8, group="box")
box("flag", (0.03, 0.05, 0.24), (0.225, -0.02, 0.76), BARK, 0, "box")
for o in meshes("box"):
    flat(o)

world((0.75, 0.86, 1.0), 0.6)
# One sun, low and warm. Its shadow does half of the drawing.
light("sun", "SUN", (-3, -3.2, 4.2), (0, 0, 0), 3.1, (1.0, 0.84, 0.62), 0.03)
camera(EYE, LOOK, FOV)

if MODE == "preview":
    bpy.context.scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.95, 0.72, 0.55, 1)
    preview(OUT / "preview.png")
elif MODE == "place":
    for o in meshes("box"):
        o.hide_render = True
    lit(join(meshes("room"), "place"), OUT, 1024, 128)
elif MODE == "box":
    for o in meshes("room"):
        o.hide_render = True
    # One mesh, so an outline draws only the silhouette.
    piece = join(meshes("box"), "box")
    paint([piece], "box", OUT, 256)
    pivot(piece, (0.05, -0.1, 0))
    export([piece], OUT / "box.glb")
else:
    sys.exit(__doc__)
