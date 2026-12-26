"""Write repeated shapes once with a transform and finish for each instance.
Coordinates use Blender's Z-up frame; local templates fit within ± 8 units.
"""

import gzip
import struct

import bpy
from studio import args, scene, view


def clamp(n):
    return max(-127, min(127, round(n * 127)))


def to_srgb(f):
    return min(255, round((12.92 * f if f <= 0.0031308 else 1.055 * f ** (1 / 2.4) - 0.055) * 255))


def template(data):
    data.calc_loop_triangles()
    xyz = [tuple(round(a * 4096) for a in v.co) for v in data.vertices]
    lookup = {}
    indices = bytearray()
    loops = []
    for l in data.loops:
        packed = struct.pack("<3h3bx", *xyz[l.vertex_index], *map(clamp, data.corner_normals[l.index].vector))
        ix = lookup.setdefault(packed, len(lookup))
        loops.append(ix)
    for t in data.loop_triangles:
        ix = [loops[i] for i in t.loops]
        if ix[0] != ix[1] and ix[1] != ix[2] and ix[0] != ix[2]:
            indices.extend(struct.pack("<3H", *ix))
    return struct.pack("<2I", len(lookup), len(indices) // 2) + b"".join(lookup) + indices


bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
shapes = {}
cache = {}
for obj in scene.objects:
    section = obj.get("section", -1)
    if section < 0:
        continue
    out = obj.evaluated_get(dg)
    m = out.data.materials[0]
    attr = (
        *map(to_srgb, m.diffuse_color[:3]),
        round(m.metallic * 255),
        round(m.roughness * 255),
        min(255, round(m.get("glow", 0) * 64)),
        section,
    )
    bevel = obj.modifiers.get("edge")
    key = (obj.data.as_pointer(), bevel.width if bevel else 0, bevel.segments if bevel else 0)
    if key not in cache:
        cache[key] = template(out.to_mesh())
        out.to_mesh_clear()
    matrix = tuple(n for row in list(out.matrix_world)[:3] for n in row)
    shapes.setdefault(cache[key], []).append(struct.pack("<12f7Bx", *matrix, *attr))
header = struct.pack(
    "<4sI6f", b"JW02", len(shapes), *view["target"], view["angle"], view["elev"], view["width"]
)
payload = bytearray(header)
for geometry, instances in shapes.items():
    payload.extend(struct.pack("<I", len(instances)) + geometry + b"".join(instances))
path = args.file
path.write_bytes(gzip.compress(payload, compresslevel=9, mtime=0))
print(args.name, len(shapes), "meshes", path.stat().st_size, "bytes")
