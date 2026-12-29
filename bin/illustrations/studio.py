"""Small, original physical illustrations. Run in Blender 4.3+, no add-ons."""

import argparse
import random
import sys
from math import cos, pi, sin
from math import radians as rad
from pathlib import Path

import bpy
from mathutils import Euler, Matrix, Vector

parser = argparse.ArgumentParser()
parser.add_argument(
    "name",
    choices=(
        "maglens",
        "dualstrike",
        "polaris",
        "metro",
        "mutouch",
        "oralsense",
        "demo",
        "freeloop",
        "switch",
        "winter",
        "observatory",
        "defense",
        "clearance",
        "keyboard",
        "keyevent",
    ),
)
parser.add_argument("file", type=Path)
parser.add_argument("--samples", type=int, default=6)
parser.add_argument("--size", type=int, default=660)
parser.add_argument("--theta", type=float, default=0)
parser.add_argument("--tilt", type=float, default=0)
parser.add_argument("--quality", type=int, default=93)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = args.samples
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = True
scene.cycles.max_bounces = 5
scene.cycles.transmission_bounces = 4
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 3
scene.cycles.sample_clamp_indirect = 4
scene.render.resolution_x = args.size
scene.render.resolution_y = round(args.size * 2 / 3)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
if args.file.suffix == ".webp":
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = args.quality
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0
scene.world = bpy.data.worlds.new("Studio")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.64, 0.74, 0.93, 1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.37
random.seed(40)


def srgb(v):
    c = int(v, 16) / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def color(hex):
    if not isinstance(hex, str):
        return hex
    return tuple(srgb(hex.replace("#", "")[i : i + 2]) for i in (0, 2, 4)) + (1.0,)


mt = {}


def mat(code, metal=0.0, rough=0.37, emit=0.0, coat=0.15):
    if not isinstance(code, str):
        return code
    key = (code, metal, rough, emit, coat)
    if key in mt:
        return mt[key]
    m = bpy.data.materials.new(code)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    p = nodes.get("Principled BSDF").inputs
    m.diffuse_color = color(code)
    m.metallic = metal
    m.roughness = rough
    m["glow"] = emit
    p["Base Color"].default_value = color(code)
    p["Metallic"].default_value = metal
    p["Roughness"].default_value = rough
    p["Coat Weight"].default_value = coat
    if emit:
        p["Emission Color"].default_value = color(code)
        p["Emission Strength"].default_value = emit
    mt[key] = m
    return m


def metal(code, gloss=0.255):
    return mat(code, 0.78, gloss)


def glow(code, strength=2):
    return mat(code, 0.08, 0.27, strength)


def grain(m, scale=100, depth=0.13, dist=0.012):
    nodes = m.node_tree.nodes
    links = m.node_tree.links
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 2
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = depth
    bump.inputs["Distance"].default_value = dist
    co = nodes.new("ShaderNodeTexCoord")
    links.new(co.outputs["Object"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], nodes.get("Principled BSDF").inputs["Normal"])
    return m


ink = mat("0C202E", 0.25, 0.33)
jet = mat("07131C", 0.15, 0.39)
tire = mat("111C28", 0.05, 0.53, 0, 0.03)
steel = metal("C7D7E4")
darksteel = metal("496073")
silver = metal("E0ECF0", 0.22)
copper = metal("E69043")
gold = metal("F7BA54")
warm = glow("FFB84D", 1.6)
ice = glow("87F8F2", 1.6)
white = mat("ECF8FA", 0.12, 0.285)
axis = (0, 0, 1)
identity = Matrix.Identity(4)


class scope:
    def __init__(self, pos=(0, 0, 0), a=0, rx=0, ry=0, group=None, scale=1):
        self.m = (
            Matrix.Translation(Vector(pos))
            @ Euler((rad(rx), rad(ry), rad(a)), "XYZ").to_matrix().to_4x4()
            @ Matrix.Scale(scale, 4)
        )
        self.g = group

    def __enter__(self):
        global transform, part
        self.old = (transform, part)
        transform = transform @ self.m
        if self.g is not None:
            part = self.g

    def __exit__(self, *args):
        global transform, part
        transform, part = self.old


part = 0
transform = identity
meshes = {}


def link(obj, loc, m=None, rotation=None, bevel=0, segments=3):
    scene.collection.objects.link(obj)
    if m is not None and len(obj.data.materials) == 0:
        obj.data.materials.append(mat(m))
    obj["section"] = part
    obj.matrix_world = (
        transform @ Matrix.Translation(Vector(loc)) @ (rotation if rotation is not None else identity)
    )
    if bevel:
        mod = obj.modifiers.new("edge", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.harden_normals = True
        mod.limit_method = "ANGLE"
        mod.angle_limit = 0.44
        mod = obj.modifiers.new("normal", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
    return obj


def mesh(key, vertices, faces, m, smooth=False):
    if key not in meshes:
        data = bpy.data.meshes.new(str(m)[:26])
        data.from_pydata(vertices, [], faces)
        data.update()
        for i, f in enumerate(data.polygons):
            f.use_smooth = smooth is True or (isinstance(smooth, int) and i < smooth)
        meshes[key] = data
    return bpy.data.objects.new("part", meshes[key])


def rot(a=0, rx=0, ry=0):
    return Euler((rad(rx), rad(ry), rad(a)), "XYZ").to_matrix().to_4x4()


def box(loc, dims, m, b=0.025, a=0, rx=0, ry=0, n=3):
    x, y, z = [v * 0.5 for v in dims]
    v = [(i * x, j * y, k * z) for k in [-1, 1] for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return link(mesh(("b", tuple(dims), m), v, f, m), loc, m, rot(a, rx, ry), min(b, min(x, y, z) * 0.98), n)


def cyl(loc, r, h, m, b=0.008, n=48, a=0, rx=0, ry=0, up=None, r2=None):
    top = r2 if r2 is not None else r
    key = ("c", r, h, m, n, top)
    v = []
    f = []
    if key not in meshes:
        v = [
            (rr * cos(i * 2 * pi / n), rr * sin(i * 2 * pi / n), z)
            for z, rr in ((-h / 2, r), (h / 2, top))
            for i in range(n)
        ]
        f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        f += [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    R = rot(a, rx, ry) if up is None else Vector(up).to_track_quat("Z", "Y").to_matrix().to_4x4()
    return link(mesh(key, v, f, m, n if n > 12 else False), loc, m, R, min(b, r * 0.4, h * 0.45), 3)


def rod(p, q, r, m, b=0.005, n=24):
    p, q = Vector(p), Vector(q)
    return cyl((p + q) * 0.5, r, (q - p).length, m, b, n, up=q - p)


def ball(loc, r, m, scale=(1, 1, 1), n=24):
    key = ("s", m, r, scale, n)
    v = []
    f = []
    if key not in meshes:
        for i in range(n // 2 + 1):
            t = i * 2 * pi / n
            for j in range(n):
                p = j * 2 * pi / n
                v.append(
                    (r * scale[0] * sin(t) * cos(p), r * scale[1] * sin(t) * sin(p), r * scale[2] * cos(t))
                )
        for i in range(n // 2):
            for j in range(n):
                p = i * n + j
                q = i * n + (j + 1) % n
                f.append((p, p + n, q + n, q))
    return link(mesh(key, v, f, m, True), loc, m)


def wire(points, r, m, loop=False, bezier=False, steps=2):
    data = bpy.data.curves.new("path", "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 16
    data.bevel_depth = r
    data.bevel_resolution = steps
    data.use_fill_caps = True
    spline = data.splines.new("BEZIER" if bezier else "POLY")
    pts = spline.bezier_points if bezier else spline.points
    pts.add(len(points) - 1)
    for pt, co in zip(pts, points):
        if bezier:
            pt.co = co
            pt.handle_left_type = pt.handle_right_type = "AUTO"
        else:
            pt.co = (*co, 1)
    spline.use_cyclic_u = loop
    return link(bpy.data.objects.new("line", data), (0, 0, 0), m)


def polar(r, t, z=0):
    return (r * cos(rad(t)), r * sin(rad(t)), z)


def arc(loc, r, d, m, start=0, end=360, n=96):
    loop = end - start >= 360
    return wire(
        [
            tuple(Vector(loc) + Vector(polar(r, start + (end - start) * i / n)))
            for i in range(n + int(not loop))
        ],
        d,
        m,
        loop,
        False,
        1,
    )


def slab(points, z, h, m, b=0):
    v = [(x, y, k) for k in [z - h / 2, z + h / 2] for x, y in points]
    n = len(points)
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [
        (i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)
    ]
    return link(mesh(("slab", tuple(points), h, z, m), v, f, m), (0, 0, 0), m, None, b)


def rect(loc, dx, dy, dz, r, m, b=0.009, n=10):
    points = []
    for k, (x, y) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for i in range(n + 1):
            t = rad(90 * (k + i / n))
            points.append(((dx / 2 - r) * x + r * cos(t), (dy / 2 - r) * y + r * sin(t)))
    with scope(loc):
        return slab(points, 0, dz, m, b)


def label(loc, s, size, m, font="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", a=0, rx=0):
    data = bpy.data.curves.new("label", type="FONT")
    data.body = s
    data.align_x = data.align_y = "CENTER"
    data.size = size
    data.extrude = 0.002
    data.bevel_depth = 0.0005
    if Path(font).is_file():
        data.font = bpy.data.fonts.load(font, check_existing=True)
    return link(bpy.data.objects.new("label", data), loc, m, rot(a, rx))


def bolt(loc, r=0.042, m=steel):
    with scope(loc):
        cyl((0, 0, 0.006), r, 0.018, m, 0.003, 20)
        cyl((0, 0, 0.015), r * 0.48, 0.003, jet, 0, 6)


def plane(m):
    with scope(group=-1):
        box((0, 0, -0.12), (90, 90, 0.24), m, 0)


def camera(target=(0, 0, 0.7), angle=28, elev=33, width=8):
    global view
    angle += args.theta
    elev += args.tilt
    view = {"target": target, "angle": angle, "elev": elev, "width": width}
    data = bpy.data.cameras.new("Lens")
    data.type = "ORTHO"
    data.ortho_scale = width
    cam = bpy.data.objects.new("Camera", data)
    scene.collection.objects.link(cam)
    cam.location = (
        Vector(target)
        + Vector((sin(rad(angle)) * cos(rad(elev)), -cos(rad(angle)) * cos(rad(elev)), sin(rad(elev)))) * 20
    )
    cam.rotation_euler = (Vector(target) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam


def area(loc, power, size, tone="FFFFFF", to=(0, 0, 0.75), sy=None):
    data = bpy.data.lights.new("studio", type="AREA")
    data.energy = power
    data.color = color(tone)[:3]
    data.shape = "DISK" if not sy else "RECTANGLE"
    data.size = size
    if sy:
        data.size_y = sy
    obj = bpy.data.objects.new("light", data)
    scene.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def lights(side="A0E8FF", gain=1):
    area((-3, -4, 7), 630 * gain, 5, "FFF3DD")
    area((4, 2, 5.7), 450 * gain, 4, side, sy=2)
    area((-5, 3, 5), 310 * gain, 3, side, sy=1.2)
    area((4, -4, 2.4), 135 * gain, 3, "F6F9FF", sy=2.5)


def cap(c, letter, paint):
    shape = [
        (0.01, 1.01),
        (0.05, 1.033),
        (0.12, 1.028),
        (0.73, 0.861),
        (0.80, 0.839),
        (0.847, 0.79),
        (0.854, 0.746),
    ]
    base = []
    for k, (x, y) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for i in range(9):
            a = rad(90 * (k + i / 8))
            base.append((0.813 * x + 0.187 * cos(a), 0.813 * y + 0.187 * sin(a)))
    n = len(base)
    v = [(x * r, y * r, z) for z, r in shape for x, y in base]
    q = len(v)
    f = [
        (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)
        for j in range(len(shape) - 1)
        for i in range(n)
    ]
    f.extend([tuple(reversed(range(n))), tuple(range(q - n, q))])
    link(mesh(("cap", c), v, f, c, q - n), (0, 0, 0), c)
    label((0, 0, 0.863), letter, 1.38, paint)
