"""OralSense brushing setup. See panels a–c of the authors' overview."""

from math import cos, pi, sin
from studio import (
    arc,
    ball,
    box,
    camera,
    cyl,
    darksteel,
    gold,
    ink,
    jet,
    mat,
    metal,
    rect,
    rod,
    scope,
    silver,
    steel,
    white,
    wire,
)
from wearable import chip, head, lightbox, resistor

lift = 1.67
camera((0, -1.675, 2.385 + lift), 69, 9, 7.29)
lightbox("8CD6D3", "A6FCF3")
head(lift)

# Sensing module in panel a of the authors' OralSense overview. The device
# hangs below the ears rather than sitting on the brush or inside the mouth.
frame = mat("142735", 0.14, 0.36)
turquoise = mat("1BBBB2", 0.22, 0.29)
pcb = mat("083942", 0.22, 0.40)
chip_lid = mat("54D4C8", 0.38, 0.31)
for side in (1, -1):

    def rail(path, radius, material=frame):
        wire([(side * x, y, z) for x, y, z in path], radius, material, False, True)

    with scope((0, 0, lift), group=1):
        rail(
            [
                (1.89, -0.235, 3.04),
                (1.89, -0.17, 3.40),
                (1.91, 0.16, 3.655),
                (1.92, 0.61, 3.665),
                (1.89, 1.19, 3.51),
                (1.62, 1.87, 3.335),
                (1.0, 2.345, 3.18),
                (0.0, 2.57, 3.13),
            ],
            0.097,
        )
        ball((side * 1.89, -0.235, 3.04), 0.096, frame)
        rail(
            [
                (1.932, 0.59, 3.64),
                (2.228, 0.414, 3.25),
                (2.05, -0.059, 2.64),
                (1.88, -0.40, 2.214),
                (1.72, -0.765, 1.987),
            ],
            0.088,
        )
        rail([(1.94, 0.101, 3.688), (1.954, 0.37, 3.70), (1.956, 0.72, 3.642)], 0.029, turquoise)
        # The battery and lead sit behind the PCB, by the end of the support.
        rod((side * 1.75, -0.81, 2.092), (side * 1.87, -0.265, 2.191), 0.121, steel, 0.019)
        rod((side * 1.782, -0.661, 2.119), (side * 1.794, -0.61, 2.129), 0.127, gold, 0.006)
        rail(
            [(1.756, -0.72, 2.13), (1.84, -0.804, 2.222), (1.87, -1.01, 2.216), (1.82, -1.055, 2.13)],
            0.014,
            "E6654B",
        )
        rail(
            [(1.74, -0.72, 2.14), (1.80, -0.804, 2.265), (1.825, -1.034, 2.25), (1.813, -1.086, 2.121)],
            0.016,
            jet,
        )
        with scope((1.64 * side, -1.143, 1.887), a=side * 67, rx=90, ry=-8 * side):
            rect((0, 0, -0.044), 1.263, 0.708, 0.162, 0.093, frame, 0.028)
            rect((0, 0, 0.04), 1.219, 0.665, 0.038, 0.065, turquoise, 0.008)
            rect((0, 0, 0.066), 1.196, 0.65, 0.035, 0.06, pcb, 0.007)
            # Strain relief where the pair of battery leads meets the board.
            rect((0.168 * side, 0.219, 0.109), 0.118, 0.098, 0.054, 0.016, white, 0.006, n=4)
            for contact in (0.147, 0.187):
                cyl((contact * side, 0.22, 0.134), 0.018, 0.022, darksteel, 0.003, 14)
            for s in (-1, 1):
                for x in (-0.454, 0, 0.454):
                    chip(x * side, 0.204 * s, 0.085, 0.146, chip_lid)
                    for dx in (-0.081, 0.081):
                        cyl((x * side + dx, 0.099 * s, 0.085), 0.009, 0.005, gold, 0, 12)
                for x in (-0.557, 0.557):
                    cyl((x, 0.285 * s, 0.087), 0.021, 0.009, gold, 0.003, 16)
                    cyl((x, 0.285 * s, 0.092), 0.011, 0.006, jet, 0, 12)
                for i in (-1, 0, 1):
                    resistor(0.345 * side, i * 0.051 + 0.165 * s, 0.084, 0.68)
                    resistor(-0.33 * side, i * 0.052 + 0.173 * s, 0.084, 0.64)
            rect((-0.202 * side, 0, 0.10), 0.402, 0.30, 0.037, 0.016, ink, 0.004, n=3)
            rect((-0.208 * side, 0, 0.13), 0.312, 0.217, 0.044, 0.011, steel, 0.005, n=3)
            for s in (-1, 1):
                for i in range(-4, 5):
                    box((-0.2 * side + i * 0.042, 0.15 * s, 0.12), (0.022, 0.031, 0.011), gold, 0.002, n=1)
            for i in range(6):
                box((0.198 * side, (i - 2.5) * 0.030, 0.10), (0.087, 0.011, 0.022), gold, 0.003, n=1)
            rect((0.243 * side, 0, 0.113), 0.085, 0.215, 0.055, 0.018, white, 0.005, n=4)
            box((0.025 * side, 0, 0.115), (0.117, 0.118, 0.057), jet, 0.012)
            cyl((0.027 * side, 0, 0.146), 0.035, 0.024, silver, 0.003, 24)
            rect((0.464 * side, 0, 0.101), 0.224, 0.1, 0.038, 0.021, ink, 0.006)
            for w in range(4):
                cyl(((0.402 + 0.042 * w) * side, 0, 0.126), 0.011, 0.016, gold, 0, 12)

# Panel b shows a passive magnet at the brush head. Leave the gap visible
# so that the marker and the bristles can be inspected from opposite sides.
grip = mat("068D8D", 0.15, 0.28)
gel = mat("65DED0", 0.04, 0.28)
light = mat("FAF9F2", 0.03, 0.26)
with scope((0.343, -3.145, 1.623 + lift), a=115, rx=-36, ry=-6, group=2):
    rect((-2.341, 0, 0.006), 2.528, 0.464, 0.36, 0.217, light, 0.119)
    rect((-2.26, 0, -0.154), 1.92, 0.293, 0.093, 0.141, grip, 0.032)
    rect((-2.26, 0, 0.16), 1.96, 0.32, 0.086, 0.147, grip, 0.032)
    for x in range(6):
        for s in (-1, 1):
            rect((-1.616 - 0.116 * x, 0.0, 0.199 * s), 0.044, 0.185, 0.02, 0.021, gel, 0.005, n=4)
    cyl((-0.772, 0, 0.002), 0.181, 1.127, light, 0.024, 40, ry=90, r2=0.115)
    cyl((-0.987, 0, 0), 0.174, 0.08, grip, 0.012, 40, ry=90)
    cyl((-0.914, 0, 0), 0.169, 0.03, gel, 0.006, 40, ry=90)
    rect((0, 0, 0.016), 0.821, 0.385, 0.164, 0.189, light, 0.05)
    rect((0, 0, 0.103), 0.783, 0.355, 0.039, 0.172, gel, 0.011)
    for i in range(-4, 5):
        for j in (-1, 0, 1):
            if abs(i) == 4 and j:
                continue
            h = 0.235 + 0.042 * (abs(i) > 2) + 0.021 * abs(j)
            x, y = i * 0.079, j * 0.104
            paint = grip if not j else light if abs(i) < 3 else gel
            # A fine outer crown around each tuft stays legible up close.
            cyl((x, y, 0.119 + h / 2), 0.023, h, paint, 0.003, 16, r2=0.020)
            for k in range(6):
                angle = k * pi / 3
                u, v = cos(angle), sin(angle)
                root = (x + 0.019 * u, y + 0.019 * v, 0.115)
                tip = (x + 0.027 * u, y + 0.027 * v, 0.118 + h + 0.003 * ((i + k) % 3))
                rod(root, tip, 0.0105, paint, 0.0022, 10)
    with scope(group=3):
        # Warm finish makes the passive disc legible against the polymer.
        cyl((0.089, 0, -0.084), 0.151, 0.059, ink, 0.016, 56)
        cyl((0.089, 0, -0.137), 0.137, 0.084, metal("F48B3D", 0.3), 0.009, 56)
        arc((0.089, 0, -0.174), 0.126, 0.006, gold, n=48)
