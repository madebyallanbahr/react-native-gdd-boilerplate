"""Blender helpers shared by every scene script of a game.

Import it from a script in this folder, as scripts/art/example.py does:

    from kit import *

Units are meters. The table top is z = 0, the player stands at -y and looks
to +y. Needs the `bpy` module, installed as docs/ART.md explains.
"""

import json
import math
from pathlib import Path

import bpy  # First: it provides bmesh and mathutils.
import bmesh
from mathutils import Matrix, Vector

D = bpy.data
LIMIT = 9800  # Triangles in a file. The validator stops at 10,000.


def start():
    """An empty file. Call it before anything else."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


# --- scene -------------------------------------------------------------------
def link(ob, group="room"):
    """Moves an object to a named collection."""
    col = D.collections.get(group)
    if not col:
        col = D.collections.new(group)
        bpy.context.scene.collection.children.link(col)
    for c in list(ob.users_collection):
        c.objects.unlink(ob)
    col.objects.link(ob)
    return ob


def meshes(group):
    return [o for o in D.collections[group].objects if o.type == "MESH"]


def active(*objects):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


def triangles(*objects):
    return sum(len(p.vertices) - 2 for o in objects for p in o.data.polygons)


def world(color=(1.0, 0.86, 0.68), strength=0.22):
    w = D.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    back = w.node_tree.nodes["Background"]
    back.inputs[0].default_value = (*color, 1)
    back.inputs[1].default_value = strength
    return w


def light(name, kind, at, to, energy, color, size=1.0):
    """`size` is the width of an AREA, the angle of a SUN or a soft radius."""
    d = D.lights.new(name, kind)
    d.energy, d.color = energy, color
    setattr(d, {"AREA": "size", "SUN": "angle"}.get(kind, "shadow_soft_size"), size)
    o = D.objects.new(name, d)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    return link(o, "lights")


def camera(at, to, fov):
    """The same place and vertical angle the game uses."""
    cam = D.objects.new("cam", D.cameras.new("cam"))
    cam.location = at
    cam.rotation_euler = (Vector(to) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.sensor_fit, cam.data.angle = "VERTICAL", math.radians(fov)
    link(cam, "lights")
    bpy.context.scene.camera = cam
    return cam


# --- materials and shapes ----------------------------------------------------
def image(path, data=False):
    img = D.images.load(str(path), check_existing=True)
    if data:
        img.colorspace_settings.name = "Non-Color"
    return img


def material(name, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0, tex=None, scale=None, tint=None, bump=0.6, **extra):
    """`tex` is a folder that fetch.mjs filled. It is projected from six sides,
    so nothing needs hand made coordinates, and at its real size: a board looks
    like a toy when its grain is too big. `scale` over 1 repeats it more."""
    mat = D.materials.new(name)
    mat.use_nodes = True
    n, l = mat.node_tree.nodes, mat.node_tree.links
    p = n["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    for key, value in extra.items():
        p.inputs[key.replace("_", " ")].default_value = value
    if not tex:
        return mat
    tex = Path(tex)
    origin = tex / "origin.json"
    real = json.loads(origin.read_text())["meters"][:1] if origin.exists() else []
    place, size = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping")
    size.inputs["Scale"].default_value = ((scale or 1) / (real or [1])[0],) * 3
    l.new(place.outputs["Object"], size.inputs[0])

    def read(file, data):
        t = n.new("ShaderNodeTexImage")
        t.image = image(tex / file, data)
        t.projection, t.projection_blend = "BOX", 0.15
        l.new(size.outputs[0], t.inputs[0])
        return t.outputs[0]

    col = read("diff.jpg", False)
    if tint:
        mix = n.new("ShaderNodeMix")
        mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
        mix.inputs[0].default_value = 1
        l.new(col, mix.inputs[6])
        mix.inputs[7].default_value = (*tint, 1)
        col = mix.outputs[2]
    l.new(col, p.inputs["Base Color"])
    if (tex / "rough.jpg").exists() and not metal:
        l.new(read("rough.jpg", True), p.inputs["Roughness"])
    if bump:
        b = n.new("ShaderNodeBump")
        b.inputs["Strength"].default_value, b.inputs["Distance"].default_value = bump, 0.004
        height = read("disp.jpg", True) if (tex / "disp.jpg").exists() else col
        l.new(height, b.inputs["Height"])
        l.new(b.outputs[0], p.inputs["Normal"])
    return mat


def mesh(name, verts, faces, mat, group="room", smooth=False):
    me = D.meshes.new(name)
    me.from_pydata(verts, [], faces)
    ob = link(D.objects.new(name, me), group)
    me.materials.append(mat)
    if smooth:
        me.shade_smooth()
    return ob


def apply(ob):
    active(ob)
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    return ob


def bevel(ob, width, segments=3):
    """Real edges are never sharp. The highlight on them sells the material."""
    m = ob.modifiers.new("bevel", "BEVEL")
    m.width, m.segments, m.limit_method = width, segments, "ANGLE"
    apply(ob)
    ob.data.shade_smooth()
    ob.modifiers.new("normals", "WEIGHTED_NORMAL").keep_sharp = True
    return apply(ob)


def box(name, size, at, mat, r=0.004, group="room", seg=2):
    x, y, z = (s / 2 for s in size)
    v = [(i, j, k) for k in (-z, z) for j in (-y, y) for i in (-x, x)]
    f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    ob = mesh(name, v, f, mat, group)
    ob.location = at
    return bevel(ob, r, seg) if r else ob


def lathe(name, profile, at, mat, axis="z", seg=48, group="room", caps=True):
    """Turns (radius, height) pairs around an axis. Use caps=False for what is
    open, or a lid will hide the inside."""
    v, f = [], []
    for r, h in profile:
        for i in range(seg):
            a = i / seg * math.tau
            v.append((r * math.cos(a), r * math.sin(a), h))
    for j in range(len(profile) - 1):
        for i in range(seg):
            k = (i + 1) % seg
            f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    if caps and profile[0][0] > 1e-5:
        f.append(tuple(reversed(range(seg))))
    if caps and profile[-1][0] > 1e-5:
        f.append(tuple((len(profile) - 1) * seg + i for i in range(seg)))
    ob = mesh(name, v, f, mat, group, True)
    if axis == "y":  # The height grows toward the player.
        ob.rotation_euler = (math.pi / 2, 0, 0)
    elif axis == "x":
        ob.rotation_euler = (0, math.pi / 2, 0)
    ob.location = at
    ob.modifiers.new("split", "EDGE_SPLIT").split_angle = math.radians(38)
    return apply(ob)


def tube(name, points, radius, mat, group="room", res=8, closed=False, sides=3):
    """A cord, wire or handle through these points."""
    cu = D.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", radius, sides
    s = cu.splines.new("NURBS")
    s.points.add(len(points) - 1)
    for p, c in zip(s.points, points):
        p.co = (*c, 1)
    s.use_endpoint_u, s.use_cyclic_u, s.order_u = not closed, closed, 4
    s.resolution_u = res
    cu.use_fill_caps = True
    ob = link(D.objects.new(name, cu), group)
    cu.materials.append(mat)
    active(ob)
    bpy.ops.object.convert(target="MESH")
    ob.data.shade_smooth()
    return ob


def prop(path, at, turn=0, scale=1.0, group="props", tris=2500, tilt=(0, 0)):
    """Imports a glTF of a library as one reduced mesh."""
    before = set(D.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    new = [o for o in D.objects if o not in before]
    parts = [o for o in new if o.type == "MESH"]
    empties = [o.name for o in new if o.type != "MESH"]
    # Glass would bake as a dark film over what it covers.
    for o in parts:
        clear = {i for i, m in enumerate(o.data.materials) if m and any(w in m.name.lower() for w in ("glass", "lens"))}
        if clear:
            drop(o, lambda f: f.material_index in clear)
    parts = [o for o in parts if len(o.data.polygons)]
    active(*parts)
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for name in empties:
        D.objects.remove(D.objects[name])
    ob.name = Path(path).stem
    slim(ob, tris)
    ob.location, ob.scale = at, (scale,) * 3
    ob.rotation_mode = "XYZ"  # The importer leaves quaternions on.
    ob.rotation_euler = (*tilt, math.radians(turn))
    return link(ob, group)


# --- for the phone -----------------------------------------------------------
def drop(ob, test):
    """Deletes the faces that pass the test."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if test(f)], context="FACES")
    bm.to_mesh(ob.data)
    bm.free()


def slim(ob, limit=LIMIT):
    count = triangles(ob)
    if count > limit:
        ob.modifiers.new("less", "DECIMATE").ratio = limit / count
        apply(ob)
    return ob


def join(objects, name):
    """One mesh, one draw call. Applies the place of every object."""
    objects = [o for o in objects if o.type == "MESH" and len(o.data.polygons)]
    for o in objects:
        # Library props keep the coordinates of their own texture.
        for layer in o.data.uv_layers[:1]:
            layer.name = "source"
    active(*objects)
    bpy.ops.object.make_single_user(object=True, obdata=True)
    if len(objects) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    ob.name = ob.data.name = name
    return ob


def cull(objects, blockers, eyes):
    """Drops faces that no camera of the game can see. `eyes` holds every
    place the camera stops at, and the ends of its small sways."""
    from mathutils.bvhtree import BVHTree

    bpy.context.view_layer.update()
    verts, faces = [], []
    for o in blockers:
        base = len(verts)
        verts += [o.matrix_world @ v.co for v in o.data.vertices]
        faces += [[base + i for i in p.vertices] for p in o.data.polygons]
    tree = BVHTree.FromPolygons(verts, faces)
    eyes = [Vector(e) for e in eyes]
    for o in objects:
        seen, m = set(), o.matrix_world
        for p in o.data.polygons:
            mid = m @ p.center
            points = [mid] + [(m @ o.data.vertices[i].co).lerp(mid, 0.15) for i in p.vertices]
            for eye in eyes:
                if any((hit := tree.ray_cast(eye, (q - eye).normalized())[0]) and (hit - q).length < 0.004 for q in points):
                    seen.update(p.vertices)
                    break
        # Two more rings of faces, so a small move never opens a slit.
        for _ in range(2):
            seen.update([i for p in o.data.polygons if not seen.isdisjoint(p.vertices) for i in p.vertices])
        drop(o, lambda f: not any(v.index in seen for v in f.verts))


def pivot(ob, at):
    """The point a loose piece turns around in the game."""
    ob.data.transform(Matrix.Translation(-Vector(at)))
    ob.location = at


# --- bake --------------------------------------------------------------------
def cycles(samples, look="AgX - Medium High Contrast", exposure=0.55):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.view_settings.view_transform = "AgX" if look else "Standard"
    scene.view_settings.look = look or "None"
    scene.view_settings.exposure = exposure


def preview(path, samples=32, size=(390, 844)):
    """A fast picture from the camera of the game. Judge this before baking."""
    cycles(samples)
    render = bpy.context.scene.render
    render.resolution_x, render.resolution_y = size
    render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def panorama(at, path):
    """The room as the live piece sees it. light.mjs turns this picture into
    reflections, so the metal mirrors this very place."""
    cam = bpy.context.scene.camera
    cam.location, cam.rotation_euler = at, (math.pi / 2, 0, -math.pi / 2)
    cam.data.type, cam.data.panorama_type = "PANO", "EQUIRECTANGULAR"
    cycles(128, look=None, exposure=-0.8)
    render = bpy.context.scene.render
    render.resolution_x, render.resolution_y = 512, 256
    render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def unwrap(objects, gap):
    for o in objects:
        layer = o.data.uv_layers.new(name="bake")
        o.data.uv_layers.active = layer
        layer.active_render = False
    active(*objects)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=gap, area_weight=0.4)
    bpy.ops.object.mode_set(mode="OBJECT")


def target(objects, name, size):
    """The picture that receives the bake, set in every material."""
    img = D.images.new(name, size, size, float_buffer=True)
    for m in {m for o in objects for m in o.data.materials}:
        nodes = m.node_tree.nodes
        # Props read their texture from the source layer, not from the new one.
        for t in [t for t in nodes if t.type == "TEX_IMAGE" and t.name != "bake target" and not t.inputs[0].is_linked]:
            uv = nodes.new("ShaderNodeUVMap")
            uv.uv_map = "source"
            m.node_tree.links.new(uv.outputs[0], t.inputs[0])
        t = nodes.get("bake target") or nodes.new("ShaderNodeTexImage")
        t.name, t.image = "bake target", img
        nodes.active = t
        for o in nodes:
            o.select = o == t
    return img


def save(img, path):
    scene = bpy.context.scene
    out = scene.render.image_settings
    out.file_format, out.color_mode, out.color_depth, out.compression = "PNG", "RGB", "8", 100
    img.save_render(str(path), scene=scene)


def export(objects, path):
    """Geometry and material names only. The game picks the finish by name."""
    active(*objects)
    for o in objects:
        for name in [u.name for u in o.data.uv_layers if u.name != "bake"]:
            o.data.uv_layers.remove(o.data.uv_layers[name])
        for a in list(o.data.color_attributes):
            o.data.color_attributes.remove(a)
    # "PLACEHOLDER" loses the material names, so the export keeps "EXPORT".
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", use_selection=True, export_apply=True, export_materials="EXPORT",
        export_image_format="NONE", export_animations=False, export_yup=True)
    print("EXPORT", Path(path).name, triangles(*objects), "triangles", flush=True)


def lit(ob, folder, size=1024, samples=256):
    """For what never moves: all the light of the scene goes in the texture.
    The game draws it with an unlit material."""
    slim(ob)
    unwrap([ob], 0.003)
    img = target([ob], ob.name, size)
    cycles(samples)
    bake = bpy.context.scene.render.bake
    bake.margin, bake.view_from = 6, "ACTIVE_CAMERA"
    active(ob)
    bpy.ops.object.bake(type="COMBINED", uv_layer="bake")
    save(img, Path(folder) / f"{ob.name}.png")
    # The picture holds every finish now. One material is one draw call.
    first = ob.data.materials[0]
    ob.data.materials.clear()
    ob.data.materials.append(first)
    ob.data.polygons.foreach_set("material_index", [0] * len(ob.data.polygons))
    export([ob], Path(folder) / f"{ob.name}.glb")


def paint(objects, name, folder, size=1024, reach=0.06, gap=0.012):
    """For what turns or leaves its place: color times contact shade. The game
    lights it live. Set the pivots and call export after this."""
    import numpy as np

    unwrap(objects, gap)
    # Metals have no diffuse color, so paint them first and light them live.
    metals = {}
    for m in {m for o in objects for m in o.data.materials}:
        metal = m.node_tree.nodes["Principled BSDF"].inputs["Metallic"]
        metals[m], metal.default_value = metal.default_value, 0
    cycles(96)
    scene = bpy.context.scene
    # Pieces are baked one after the other. A margin over half the gap would
    # paint over the neighbors.
    scene.render.bake.margin = max(1, int(gap * size / 2))
    layers = []
    for kind in ("color", "shade"):
        img = target(objects, f"{name} {kind}", size)
        active(*objects)
        if kind == "color":
            bpy.ops.object.bake(type="DIFFUSE", pass_filter={"COLOR"})
        else:
            scene.world.light_settings.distance = reach
            bpy.ops.object.bake(type="AO")
        a = np.empty(size * size * 4, np.float32)
        img.pixels.foreach_get(a)
        layers.append(a)
    out = layers[0] * np.clip(layers[1], 0.12, 1)
    out[3::4] = 1
    img.pixels.foreach_set(out.astype(np.float32))
    cycles(96, look=None, exposure=0)
    save(img, Path(folder) / f"{name}.png")
    for m, value in metals.items():
        m.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = value
