import os

from studio import (
    arc,
    args,
    bolt,
    box,
    camera,
    cap,
    cos,
    cyl,
    darksteel,
    glow,
    jet,
    lights,
    mat,
    metal,
    pi,
    plane,
    rad,
    rect,
    scene,
    scope,
    silver,
    sin,
    steel,
    wire,
)

"""Mechanical stroke. The key stem, its magnet and contacts move as one.
The displacement is illustrative. The range is not a particular switch model.
"""
p = float(os.getenv("STROKE", "0"))
az = 20
if os.getenv("WIDE"):
    # The landscape preview has no callouts. Center the hardware in the lens
    # and leave room for both the raised key and the base.
    scene.render.resolution_y = args.size * 9 // 16
    camera((0, 0, 1.694), az, 20, 9.56)
else:
    camera((1.047 * cos(rad(az)), 1.047 * sin(rad(az)), 1.694), az, 20, 7.625)
lights("FFEDD6", 0.74)
plane(mat("DBC9B3", 0.04, 0.59))
body = mat("143938", 0.45, 0.42)
teal = mat("19555A", 0.22, 0.34)
cream = mat("F6ECE0", 0.05, 0.275)
pad = metal("FFD18B")
orange = mat("E94814", 0.08, 0.247, 0, 0.35)
red = mat("E94124", 0.24, 0.235)
blue = mat("496EB6", 0.25, 0.249)
smoke = mat("1C2732", 0.21, 0.23)
stem = mat("EE6D2B", 0.08, 0.28)
golden = glow("FFB333", 1.7)
porcelain = glow("FFF4CF", 0.64)
# PCB with exposed copper pads, gold-plated traces and countersunk screws
rect((0, 0, 0.135), 3.87, 3.07, 0.208, 0.32, cream, 0.054)
rect((0, 0, 0.261), 3.737, 2.931, 0.091, 0.243, darksteel, 0.023)
rect((0, 0, 0.366), 3.68, 2.86, 0.162, 0.225, body, 0.026)
rect((0, 0, 0.442), 3.685, 2.86, 0.026, 0.226, teal, 0.008)
for i in [-1, 1]:
    for j in [-1, 1]:
        x = 1.585 * i
        y = 1.164 * j
        cyl((x, y, 0.454), 0.134, 0.015, pad, 0.004)
        bolt((x, y, 0.464), 0.093, silver)
    for n in range(4):
        wire(
            [
                (i * 1.734, 0.12 * n, 0.462),
                (i * 1.52, 0.12 * n, 0.462),
                (i * (0.84 - 0.095 * n), -0.68, 0.462),
                (i * (0.84 - 0.095 * n), -0.89, 0.462),
            ],
            0.008,
            pad,
        )
        cyl((i * (0.84 - 0.095 * n), -0.89, 0.464), 0.03, 0.011, pad, 0.002)
    for n in range(3):
        wire(
            [
                (i * 0.416, 0.172 * (n - 1), 0.46),
                (i * (0.55 + 0.07 * n), 0.172 * (n - 1), 0.46),
                (i * (0.55 + 0.07 * n), 0.72, 0.46),
                (i * (0.77 + 0.07 * n), 0.94, 0.46),
            ],
            0.01,
            pad,
        )
    for j in range(5):
        rect((i * (0.16 + j * 0.185), -1.29, 0.466), 0.117, 0.186, 0.021, 0.035, pad, 0.004)
    for j in range(3):
        with scope((i * 1.36, 0.78 - 0.18 * j, 0.461)):
            box((0, 0, 0.053), (0.24, 0.119, 0.106), smoke, 0.019)
            for end in [-1, 1]:
                box((end * 0.108, 0, 0.052), (0.045, 0.122, 0.103), steel, 0.01)
for r in [0.593, 0.738]:
    for a in [12, 102, 192, 282]:
        arc((0, 0, 0.464), r, 0.009, pad, a, a + 64, 28)
# The semiconductor package
for sign in [-1, 1]:
    for i in [-1, 0, 1]:
        y = i * 0.166
        rect((sign * 0.383, y, 0.471), 0.235, 0.096, 0.03, 0.018, pad, 0.006)
        box((sign * 0.36, y, 0.516), (0.19, 0.075, 0.096), silver, 0.012)
rect((0, 0, 0.568), 0.682, 0.621, 0.205, 0.062, smoke, 0.022)
rect((0, 0, 0.665), 0.603, 0.548, 0.025, 0.046, jet, 0.008)
cyl((0, 0, 0.677), 0.113, 0.012, golden, 0.005)
cyl((-0.243, 0.183, 0.684), 0.024, 0.009, silver, 0.002)
# Two guides and springs at the rear of the cutaway
lift = 0.784 * p
base = 0.54
top = 2.237 - lift
for side in [-1, 1]:
    x = side * 0.91
    y = 0.35
    for h in [base, top]:
        cyl((x, y, h), 0.228, 0.134, darksteel, 0.023)
        cyl((x, y, h), 0.173, 0.15, pad, 0.012)
    cyl((x, y, base + 0.457), 0.079, 1.02, steel, 0.016)
    cyl((x, y, top - 0.43), 0.101, 0.765, cream, 0.012)
    wire(
        [
            (
                x + 0.165 * cos(n * pi / 12),
                y + 0.165 * sin(n * pi / 12),
                base + 0.076 + (top - base - 0.152) * n / 192,
            )
            for n in range(193)
        ],
        0.031,
        metal("F9BB6C"),
    )
with scope((0, 0, -lift)):
    # Bicolour magnet and stem
    cyl((0, 0, 1.715), 0.279, 0.224, blue, 0.022)
    cyl((0, 0, 1.935), 0.279, 0.224, red, 0.022)
    cyl((0, 0, 2.086), 0.354, 0.158, darksteel, 0.017)
    cyl((0, 0, 2.156), 0.382, 0.057, silver, 0.012)
    rect((0, 0.156, 2.28), 2.263, 1.159, 0.139, 0.16, stem, 0.035)
    rect((0, 0, 2.426), 0.926, 0.93, 0.231, 0.1, orange, 0.046)
    with scope((0, 0, 2.54), scale=1.228):
        cap(orange, "K", porcelain)
