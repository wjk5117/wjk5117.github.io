"""μTouch face-touching configuration, after Fig. 7a, b, c and e."""

from math import cos, exp, pi, radians, sin
from mathutils import Matrix, Vector
from studio import (
    arc,
    ball,
    bolt,
    box,
    camera,
    cyl,
    glow,
    gold,
    jet,
    link,
    mat,
    mesh,
    metal,
    rect,
    scope,
    silver,
    steel,
    wire,
)
from wearable import chip, form, head, lightbox, resistor

lift = 1.67
camera((0.493, -2.16, 2.385 + lift), 16, 7, 7.28)
lightbox("B5AAD9", "D7CCFF")
head(lift)
frame = mat("19192F", 0.24, 0.244)
rim = metal("827DAB", 0.31)
casing = mat("CAC3E1", 0.06, 0.35)

# The carrier clips to the bridge, centered between the two lenses.
with scope((0, -0.075, lift), group=1):
    for side in [-1, 1]:
        with scope((side * 0.895, -2.385, 3.314), a=side * 6):
            shape = []
            for k, (x, z) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
                for i in range(10):
                    t = pi * 0.5 * (k + i / 9)
                    h = 0.287 * z + 0.226 * sin(t)
                    w = (0.525 * x + 0.226 * cos(t)) * (1 + 0.092 * h)
                    shape.append((w, 0.083 * w * w, h))
            wire(shape, 0.061, frame, True, False, 3)
            wire([(x * 0.947, y - 0.017, z * 0.93) for x, y, z in shape], 0.012, rim, True)
            box((0.812 * side, 0.071, 0.353), (0.259, 0.184, 0.198), frame, 0.043)
            for u in [-1, 1]:
                cyl((0.839 * side + 0.046 * u, -0.022, 0.359), 0.019, 0.009, silver, 0.001, 12, rx=90)
            bolt((0.841 * side, 0.065, 0.452), 0.037)
        wire(
            [
                (s * side, y, z)
                for s, y, z in [
                    (1.772, -2.246, 3.665),
                    (1.832, -1.464, 3.684),
                    (1.87, -0.345, 3.668),
                    (1.909, 0.405, 3.653),
                    (1.928, 0.798, 3.605),
                    (1.892, 1.115, 3.216),
                ]
            ],
            0.064,
            frame,
            False,
            True,
        )
        wire(
            [
                (s * side, y, z)
                for s, y, z in [(1.91, 0.495, 3.653), (1.928, 0.798, 3.605), (1.892, 1.115, 3.216)]
            ],
            0.073,
            frame,
            False,
            True,
        )
        wire(
            [(side * 0.16, -2.401, 3.421), (side * 0.175, -2.357, 3.343), (side * 0.17, -2.304, 3.228)],
            0.021,
            steel,
            False,
            True,
        )
        ball((side * 0.17, -2.304, 3.226), 0.074, casing, (0.65, 1.15, 1.86), 20)
    # The curved bridge ends inside each lens rim, behind the two clips.
    wire(
        [
            (-0.142, -2.424, 3.603),
            (-0.111, -2.465, 3.676),
            (0, -2.488, 3.704),
            (0.111, -2.465, 3.676),
            (0.142, -2.424, 3.603),
        ],
        0.054,
        frame,
        False,
        True,
    )

with scope((0, -2.55, 4.004 + lift), rx=90, group=2):
    # Use the PCB proportions from the text and an 8 mm sensor pitch. Drawn a little
    # larger than life so both clips and the three separate packages read.
    rect((0, 0, -0.045), 0.852, 0.437, 0.115, 0.046, casing, 0.025)
    for x in [-0.123, 0.123]:
        rect((x, -0.254, -0.012), 0.086, 0.192, 0.117, 0.034, casing, 0.012)
        cyl((x, -0.31, -0.005), 0.084, 0.1, casing, 0.012, 22, ry=90)
    board = mat("192943", 0.23, 0.35)
    rect((0, 0.003, 0.011), 0.793, 0.399, 0.045, 0.021, board, 0.009, n=4)
    rect((0, 0.02, -0.127), 0.475, 0.286, 0.062, 0.021, steel, 0.007)
    for x in [-0.264, 0, 0.264]:
        chip(x, -0.025, 0.035, 0.127, mat("8479CD", 0.42, 0.26))
        resistor(x, 0.102, 0.035, 0.853)
        resistor(x - 0.066, 0.105, 0.035, 0.52)
        for dx in [-0.049, 0, 0.049]:
            cyl((x + dx, -0.135, 0.037), 0.012, 0.006, gold, 0, 10)
    rect((-0.361, 0.089, 0.069), 0.081, 0.131, 0.071, 0.012, casing, 0.006, n=3)
    rect((0.101, -0.123, 0.054), 0.111, 0.086, 0.051, 0.012, silver, 0.008, n=3)
    cyl((0.101, -0.123, 0.09), 0.031, 0.039, jet, 0.005, 14)
    cyl((0.326, 0.133, 0.052), 0.036, 0.042, glow("FF4A2B", 1.63), 0.007, 20)
    for s in [-1, 1]:
        with scope((0, 0.026 * s, 0)):
            wire(
                [
                    (-0.366, 0.078, 0.077),
                    (-0.537, 0.083, 0.096),
                    (-0.644, -0.011, 0.069),
                    (-0.598, -0.206, -0.065),
                    (-0.404, -0.198, -0.186),
                    (-0.283, -0.113, -0.124),
                ],
                0.014,
                jet if s == 1 else "CE5444",
                False,
                True,
            )

# Relax the three free fingers into the palm. Joint positions here are in
# the hand's local frame, in decimeters, with +Z on the back of the hand.
fingers = [
    [(0.591, -0.257, -0.226), (0.906, -0.353, -0.369), (1.112, -0.400, -0.466)],
    [(1, 0, 0), (1.249, 0.021, -0.026), (1.464, 0.052, -0.092), (1.680, 0.084, -0.167)],
    [(0.935, 0.238, -0.007), (1.232, 0.351, -0.022), (1.462, 0.426, -0.082), (1.688, 0.506, -0.140)],
    [(0.826, 0.405, 0.014), (1.069, 0.547, 0.005), (1.275, 0.650, -0.052), (1.482, 0.768, -0.109)],
    [(0.696, 0.559, 0), (0.870, 0.677, -0.043), (0.981, 0.752, -0.090), (1.120, 0.852, -0.156)],
]
fingers = [[Vector(x) for x in line] for line in fingers]
angles = [[0, 0], [0, 6, 4], [43, 65, 27], [49, 65, 32], [51, 65, 30]]


def bend(p, index):
    points = fingers[index]
    v = p.copy()
    for j in reversed(range(len(angles[index]))):
        a, b = points[j : j + 2]
        axial = (b - a).normalized()
        depth = (p - a).dot(axial)
        effect = min(1, max(0, 0.5 + depth / 0.173))
        if effect:
            angle = radians(angles[index][j]) * effect
            axis = Vector((0, 0, 1)).cross(axial).normalized()
            v = a + Matrix.Rotation(angle, 3, axis) @ (v - a)
    return v


def pose(v):
    if v.x < 0.51:
        return v
    result = Vector((0, 0, 0))
    total = 0
    for i, line in enumerate(fingers):
        distance = 100
        for a, b in zip(line, line[1:]):
            t = min(1, max(0, (v - a).dot(b - a) / (b - a).length_squared))
            distance = min(distance, (v - a.lerp(b, t)).length_squared)
        w = exp(-distance / 0.003)
        total += w
        result += bend(v, i) * w
    return result / total if total > 1e-13 else v


def band(p, q, fraction, radius, finish):
    # Soft bevels along each edge of the annulus leave the bore open.
    basis = scope()
    axis = (q - p).normalized()
    basis.m = Matrix.Translation(p.lerp(q, fraction)) @ axis.to_track_quat("Z", "Y").to_matrix().to_4x4()
    with basis:
        depth = 0.039
        profile = [
            (radius - 0.025, -depth + 0.003),
            (radius - 0.003, -depth),
            (radius, -depth + 0.005),
            (radius, depth - 0.005),
            (radius - 0.003, depth),
            (radius - 0.025, depth - 0.003),
        ]
        pts = []
        faces = []
        n = 52
        for k, (r, z) in enumerate(profile):
            for j in range(n):
                a = 2 * pi * j / n
                pts.append((r * cos(a), r * sin(a), z))
                x = k * n
                y = ((k + 1) % len(profile)) * n
                faces.append((x + j, x + (j + 1) % n, y + (j + 1) % n, y + j))
        link(mesh(("magnetic ring", radius), pts, faces, finish, True), (0, 0, 0), finish)
        for z in [-0.034, 0.034]:
            arc((0, 0, z), radius - 0.001, 0.0026, rim, n=52)


direction = Vector((-0.722, 0.273, 0.63)).normalized()
across = Vector((0.56, -0.71, -0.48)).cross(direction).normalized()
back = direction.cross(across)
orientation = Matrix([direction, across, back]).transposed()
contact = Vector((0.904, -2.049, 2.275 + lift))
scale = 2.27
place = scope(group=3)
place.m = (
    Matrix.Translation(contact)
    @ orientation.to_4x4()
    @ Matrix.Scale(scale, 4)
    @ Matrix.Translation(-pose(fingers[1][-1]))
)
with place:
    form("hand", mat("E3D2C7", 0, 0.62, 0, 0), pose)
    band(*fingers[0][:2], 0.65, 0.119, metal("9F9BA1", 0.31))
    band(*fingers[1][:2], 0.62, 0.111, mat("201A39", 0.38, 0.28))
