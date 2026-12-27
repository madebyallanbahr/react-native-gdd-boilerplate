"""Low poly shapes on top of kit.py: few big faces, few colors, one light.

    from low import *

Every shape is flat shaded, stands on z = `at` and repeats exactly for the
same seed. Scatter copies with other seeds, never the same one twice in view.
"""

import random

from kit import *


def flat(ob):
    ob.data.shade_flat()
    return ob


def ramp(name, low, high, height, base=0.0, rough=0.9):
    """A color that goes from `low` at `base` to `high` at `height`, in the
    coordinates of the object. It gives volume where a single color looks cut
    from paper, and costs no texture work."""
    mat = material(name, low, rough)
    n, l = mat.node_tree.nodes, mat.node_tree.links
    place, split = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeSeparateXYZ")
    span, mix = n.new("ShaderNodeMapRange"), n.new("ShaderNodeMix")
    span.inputs["From Min"].default_value = base
    span.inputs["From Max"].default_value = height
    mix.data_type = "RGBA"
    mix.inputs[6].default_value, mix.inputs[7].default_value = (*low, 1), (*high, 1)
    l.new(place.outputs["Object"], split.inputs[0])
    l.new(split.outputs[2], span.inputs[0])
    l.new(span.outputs[0], mix.inputs[0])
    l.new(mix.outputs[2], n["Principled BSDF"].inputs["Base Color"])
    return mat


def rough(ob, amount, seed, keep=None):
    """Moves each corner a little. `keep` says which corners stay."""
    dice = random.Random(seed)
    # Faces that share a corner move together, or the shape opens in slits.
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(ob.data)
    bm.free()
    for v in ob.data.vertices:
        move = Vector([dice.uniform(-amount, amount) for _ in range(3)])
        if not (keep and keep(v.co)):
            v.co += move
    return flat(ob)


def rock(name, size, at, mat, seed, group="room", detail=1):
    """A boulder that rests on the ground. `size` is width, depth, height."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=detail + 1, radius=0.5)
    me = D.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(D.objects.new(name, me), group)
    me.materials.append(mat)
    rough(ob, 0.09, seed)
    # Cut by a few planes, a ball becomes stone.
    dice = random.Random(seed + 1)
    for _ in range(5):
        way = Vector([dice.uniform(-1, 1), dice.uniform(-1, 1), dice.uniform(-0.1, 1)]).normalized()
        for v in me.vertices:
            over = v.co.dot(way) - 0.34
            if over > 0:
                v.co -= way * over
    for v in me.vertices:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], max(0, v.co.z + 0.3) * size[2] * 1.4))
    ob.location = at
    # The cuts leave coplanar faces. Merged, they read as one big face.
    ob.modifiers.new("faces", "DECIMATE").decimate_type = "DISSOLVE"
    ob.modifiers["faces"].angle_limit = math.radians(9)
    return flat(apply(ob))


def pine(name, height, at, leaf, bark, seed, group="room", sides=7, tiers=3):
    """Cones that lean and shrink. Reads as a tree from any side."""
    dice = random.Random(seed)
    wide = height * 0.3
    parts = [lathe(name + " bark", [(wide * 0.24, 0), (wide * 0.16, height * 0.3)], (0, 0, 0), bark, seg=5, group=group)]
    foot = height * 0.2
    for i in range(tiers):
        r = wide * (1 - i * 0.27)
        top = foot + height * (0.42 if i < tiers - 1 else 0.36)
        tier = lathe(f"{name} {i}", [(r * 0.35, foot + r * 0.16), (r, foot), (0.0, top)], (0, 0, 0), leaf, seg=sides, group=group, caps=False)
        tier.data.transform(Matrix.Rotation(dice.uniform(0, math.tau), 4, "Z"))
        rough(tier, r * 0.1, seed * 10 + i, keep=lambda c, top=top: c.z > top - 1e-4)
        parts.append(tier)
        foot += height * 0.22
    ob = flat(join(parts, name))
    ob.location = at
    ob.rotation_euler = (dice.uniform(-0.04, 0.04), dice.uniform(-0.04, 0.04), dice.uniform(0, math.tau))
    return ob


def bushy(name, height, at, leaf, bark, seed, group="room"):
    """A round tree: a trunk and two or three boulders of leaves."""
    dice = random.Random(seed)
    parts = [lathe(name + " bark", [(height * 0.06, 0), (height * 0.04, height * 0.5)], (0, 0, 0), bark, seg=5, group=group)]
    for i, (x, y, z, s) in enumerate([(0, 0, 0.36, 0.62), (0.2, -0.06, 0.32, 0.4), (-0.17, 0.08, 0.5, 0.42)]):
        s *= height * dice.uniform(0.9, 1.1)
        parts.append(rock(f"{name} {i}", (s, s, s * 0.9), (x * height, y * height, z * height), leaf, seed * 10 + i, group))
    ob = flat(join(parts, name))
    ob.location = at
    ob.rotation_euler.z = dice.uniform(0, math.tau)
    return ob


def island(name, radius, depth, mat_top, mat_side, seed, group="room", sides=11, grass=0.0):
    """A piece of ground that ends on purpose. The edge frames the scene and
    there is no horizon to fill."""
    dice = random.Random(seed)
    edge = [(radius * dice.uniform(0.88, 1.06), (i + dice.uniform(-0.25, 0.25)) / sides * math.tau) for i in range(sides)]
    rings = [(1.0, 0.0), (1.0, -grass), (0.97, -grass), (0.82, -depth * 0.5), (0.4, -depth)]
    v = [(r * k * math.cos(a), r * k * math.sin(a), z) for k, z in rings for r, a in edge]
    f = [tuple(range(sides))]
    for j in range(len(rings) - 1):
        for i in range(sides):
            k = (i + 1) % sides
            f.append(((j + 1) * sides + i, (j + 1) * sides + k, j * sides + k, j * sides + i))
    f.append(tuple(reversed(range((len(rings) - 1) * sides, len(rings) * sides))))
    ob = mesh(name, v, f, mat_top, group)
    ob.data.materials.append(mat_side)
    for p in ob.data.polygons[1 + 2 * sides:]:
        p.material_index = 1
    rough(ob, radius * 0.035, seed, keep=lambda c: c.z > -grass - 1e-4)
    return ob
