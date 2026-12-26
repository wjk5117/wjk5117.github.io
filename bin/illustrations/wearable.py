"""Shared display forms and packaged components for the wearable studies.

The ceramic forms give the hardware a reference frame. See the source notes
in README.md for the cropped CC0 control meshes and hardware references.
"""

from pathlib import Path

import bmesh
from mathutils import Vector

from studio import (
    area,
    ball,
    box,
    cyl,
    gold,
    jet,
    link,
    mat,
    mesh,
    plane,
    rect,
    scope,
    silver,
)


def form(name, material, deform=None, lift=0):
    vertices, faces = [], []
    for line in (Path(__file__).parent / "forms" / (name + ".obj")).read_text().splitlines():
        values = line.split()
        if values[0] == "v":
            v = Vector(tuple(float(x) for x in values[1:]))
            vertices.append(deform(v) if deform else v)
        elif values[0] == "f":
            faces.append(tuple(int(x) - 1 for x in values[1:]))
    obj = link(mesh(name, vertices, faces, material, True), (0, 0, 0), material)
    edit = bmesh.new()
    edit.from_mesh(obj.data)
    if name == "head":
        origin, normal = (0, 0, 0.015 - lift), (0, 0, 1)
    else:
        origin, normal = (-0.23, -0.04, -0.08), (0.9274, 0.2889, 0.2376)
    bmesh.ops.bisect_plane(
        edit,
        geom=[*edit.verts, *edit.edges, *edit.faces],
        dist=0.00001,
        plane_co=origin,
        plane_no=normal,
        clear_inner=True,
    )
    end = [
        e
        for e in edit.edges
        if e.is_boundary and all(abs((v.co - Vector(origin)).dot(Vector(normal))) < 0.001 for v in e.verts)
    ]
    if end:
        bmesh.ops.holes_fill(edit, edges=end)
    edit.to_mesh(obj.data)
    edit.free()
    subdiv = obj.modifiers.new("curvature", "SUBSURF")
    subdiv.levels = 1
    subdiv.render_levels = 2
    return obj


def relax_lids(v):
    # Close the eyelids on the display bust.
    x, y, z = abs(v.x), v.y, v.z
    if y > -1.796 or not 0.412 < x < 1.121 or not 3.12 < z < 3.65:
        return v

    def curve(points):
        for (x0, a), (x1, b) in zip(points, points[1:]):
            if x0 <= x <= x1:
                return a + (b - a) * (x - x0) / (x1 - x0)

    top = curve(
        [
            (0.412, 3.36),
            (0.495, 3.38),
            (0.6, 3.449),
            (0.75, 3.506),
            (0.87, 3.502),
            (0.96, 3.484),
            (1.03, 3.454),
            (1.11, 3.392),
            (1.121, 3.39),
        ]
    )
    bot = curve(
        [
            (0.412, 3.36),
            (0.495, 3.33),
            (0.6, 3.303),
            (0.75, 3.282),
            (0.87, 3.284),
            (0.96, 3.299),
            (1.03, 3.322),
            (1.11, 3.386),
            (1.121, 3.39),
        ]
    )
    span = max(0, top - bot)
    u = min(1, max(0, (-1.796 - y) / 0.154))
    up = z > (top + bot) / 2
    k = min(1, max(0, (3.623 - z) / (3.623 - top) if up else (z - 3.125) / (bot - 3.125)))
    v.z += span * (-0.773 if up else 0.215) * k * u
    v.y -= 0.029 * k * u * span / 0.22 if up else 0
    return v


def head(lift=0):
    porcelain = mat("F1E9DF", 0.0, 0.68, 0.0, 0)
    with scope((0, 0, lift), group=4):
        form("head", porcelain, relax_lids, lift=lift)
        for side in (-1, 1):
            ball((side * 0.754, -1.704, 3.391), 0.334, porcelain, n=36)


def lightbox(floor, rim):
    with scope(scale=3):
        plane(mat(floor, 0.01, 0.68, 0.0, 0.0))
    area((-2.4, -6.5, 7.5), 550, 4.8, "FFF4E6", (0, -0.6, 2.6))
    area((4.8, 3.0, 6.4), 640, 3.2, rim, (0, 0, 3), sy=4.3)
    area((-4, 2, 4.5), 420, 2, rim, (0, 0, 3), sy=3)
    area((5, -3.6, 2.9), 95, 4.2, "F8F5FF", (0, -0.6, 2.6))


def chip(x, y, z, size, accent):
    # Square leadless package with a small, visible index mark.
    with scope((x, y, z), scale=size):
        rect((0, 0, 0.16), 1, 1, 0.31, 0.09, jet, 0.038, n=3)
        rect((0, 0, 0.315), 0.86, 0.86, 0.055, 0.05, accent, 0.015, n=3)
        cyl((-0.25, 0.25, 0.345), 0.05, 0.01, silver, 0, 10)
        for j in (-1, 1):
            for k in range(-1, 2):
                box((0.5 * j, 0.265 * k, 0.06), (0.18, 0.115, 0.11), gold, 0.014, n=1)


def resistor(x, y, z, r=1, angle=0, ceramic="E1C399"):
    with scope((x, y, z), a=angle, scale=r):
        box((0, 0, 0.01), (0.066, 0.033, 0.026), ceramic, 0.004, n=1)
        for s in [-1, 1]:
            box((s * 0.026, 0, 0.011), (0.015, 0.035, 0.028), silver, 0.003, n=1)
