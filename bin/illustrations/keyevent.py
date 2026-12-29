"""Decorative cutaway for the DualStrike animation. All coordinates are in
illustration space. Separate the moving key from the fixed keyboard and
the external field symbol so each can be highlighted independently.
"""

from studio import (
    arc,
    area,
    args,
    bolt,
    box,
    camera,
    cap,
    cyl,
    glow,
    gold,
    jet,
    label,
    lights,
    mat,
    metal,
    rect,
    scene,
    scope,
    silver,
    wire,
)

# All three layers share one canvas. Keep lettering and contact shadows
# visible in a small web card as well as in the full screen illustration.
scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_y = round(args.size * 7 / 8)
scene.render.film_transparent = True
scene.world.node_tree.nodes.get("Background").inputs[1].default_value = 0.32
camera((0, 0, 0.02), 11, 17, 8)
lights("B2DCFF", 0.66)
area((-3, 4, 4), 290, 4, "F4FBFF", sy=0.75)
area((3, 0.7, -3), 82, 3, "6D9FFF", sy=0.48)
area((0.9, -4.5, -0.6), 86, 3, "FFD3AE", sy=0.65)
area((-3, -1, -1.7), 58, 1.5, "FFCA8B", sy=0.68)
case = mat("334357", 0.48, 0.285)
edge = metal("98ABBD", 0.31)
porcelain = mat("F8F0E2", 0.065, 0.24, 0, 0.31)
legend = mat("493F3A", 0.02, 0.36)
orange = mat("F35315", 0.09, 0.242, 0, 0.39)
copper = metal("E88240", 0.23)
board = mat("14625B", 0.286, 0.32, 0, 0.41)
poly = mat("ABC5CD", 0.12, 0.22, 0, 0.42)
dark = mat("141E2C", 0.40, 0.255)
lit = glow("FFF6ED", 0.96)
brass = metal("FFC67F", 0.26)

# Cutaway key row with front legends, so the highlighted key is legible at a low angle.
with scope(group=1):
    rect((0, 0.08, -0.095), 6.96, 2.86, 0.245, 0.26, case, 0.053)
    rect((0, 0.08, -0.012), 6.973, 2.87, 0.06, 0.255, edge, 0.012)
    rect((0, 0.08, 0.044), 6.92, 2.80, 0.083, 0.24, jet, 0.01)
    rect((0, 0.08, 0.11), 6.86, 2.77, 0.105, 0.24, board, 0.019)
    for sign in (-1, 1):
        for i in range(3):
            x = sign * (0.12 + i * 0.094)
            y = -0.65 - i * 0.098
            wire(
                [
                    (x, -0.22, 0.168),
                    (x, y + 0.32, 0.168),
                    (x + sign * 0.32, y, 0.168),
                    (x + sign * 0.61, y, 0.168),
                ],
                0.011,
                gold,
            )
            cyl((x + sign * 0.65, y, 0.169), 0.032, 0.008, brass, 0.002)
        for i in range(4):
            box(
                (sign * (1.4 + i * 0.36), -1.2, 0.168),
                (0.18, 0.074, 0.016),
                brass,
                0.007,
            )
        for y in [-0.45, 0.6]:
            x = sign * 0.87
            rect((x, y, 0.243), 0.258, 0.3, 0.155, 0.049, edge, 0.025)
            cyl((x, y, 0.555), 0.088, 0.56, poly, 0.021)
            cyl((x, y, 0.84), 0.10, 0.17, edge, 0.014)
        rect((x, 0.075, 0.924), 0.255, 1.39, 0.161, 0.053, porcelain, 0.029)
        for y in (-0.445, 0.599):
            bolt((x, y, 1.004), 0.071)
        for y in (-0.18, 0, 0.18):
            rect((sign * 0.41, y, 0.223), 0.24, 0.098, 0.086, 0.022, brass, 0.015)
        # Return guides in the cut faces frame the central magnet.
        cyl((sign * 0.62, 0.4, 0.665), 0.059, 0.97, case, 0.014)
        for i in range(8):
            arc((sign * 0.62, 0.4, 0.26 + i * 0.107), 0.112, 0.032, brass, 0, 360, 32)
    for i in (-1, 1):
        for j in [-1, 1]:
            bolt((i * 3.156, j * 1.183, 0.176), 0.081)
        for j in range(-2, 3):
            rect(
                (i * 2.0 + j * 0.181, -0.762, 0.62),
                0.088,
                0.058,
                0.363,
                0.019,
                case,
                0.013,
            )
    rect((0, 0, 0.284), 0.74, 0.62, 0.21, 0.041, jet, 0.033)
    rect((0, 0, 0.39), 0.63, 0.51, 0.034, 0.027, edge, 0.013)
    rect((0, 0, 0.410), 0.50, 0.39, 0.025, 0.028, dark, 0.008)
    cyl((0, 0, 0.425), 0.109, 0.032, brass)
    for i, letter in [(-1, "J"), (1, "L")]:
        with scope((i * 2.193, 0, 0.162)):
            rect((0, 0, 0.117), 1.785, 1.753, 0.224, 0.182, case, 0.046)
            rect((0, 0, 0.485), 1.549, 1.548, 0.606, 0.166, poly, 0.06)
            rect((0, 0, 0.824), 1.685, 1.647, 0.189, 0.179, porcelain, 0.033)
            rect((0, 0, 1.08), 0.986, 0.975, 0.414, 0.148, edge, 0.034)
            with scope((0, 0, 1.365), scale=0.977):
                cap(porcelain, "", legend)
                label((0, -0.95, 0.453), letter, 0.658, legend, rx=74)
                if letter == "J":
                    rect(
                        (0, -0.589, 0.868), 0.594, 0.096, 0.044, 0.043, porcelain, 0.016
                    )

with scope(group=2):
    cyl((0, 0, 1.072), 0.23, 0.323, silver, 0.025)
    cyl((0, 0, 0.963), 0.232, 0.08, mat("488EED", 0.28), 0.007)
    cyl((0, 0, 1.221), 0.239, 0.16, orange, 0.021)
    rect((0, 0, 1.395), 0.807, 0.83, 0.349, 0.107, orange, 0.045)
    rect((0, 0, 1.506), 1.793, 1.649, 0.17, 0.156, mat("D4370B"), 0.049)
    with scope((0, 0, 1.529), scale=0.977):
        cap(orange, "", lit)
        label((0, -0.95, 0.453), "K", 0.757, lit, rx=74)

# A graphic spool icon in the negative space below the keyboard.
with scope((0, 0, -2.37), group=3):
    for k in (-1, 1):
        cyl((0, 0, k * 0.446), 0.956, 0.14, dark, 0.045, 96)
        cyl((0, 0, k * 0.438), 0.958, 0.035, brass, 0.007, 96)
    cyl((0, 0, 0), 0.755, 0.77, mat("8F3015", 0.75), 0.023, 96)
    for i in range(9):
        arc((0, 0, (i - 4) * 0.085), 0.745, 0.047, copper, 0, 360)
    cyl((0, 0, 0.547), 0.558, 0.13, edge, 0.03, 96)
    cyl((0, 0, 0.61), 0.469, 0.094, silver, 0.021, 96)
    for r in (0.684, 0.831):
        arc((0, 0, 0.518), r, 0.012, copper, 0, 360)
    for a in (0, 90, 180, 270):
        with scope(a=a):
            bolt((0.759, 0, 0.519), 0.042)

section = {"keyrow": 1, "cap": 2, "coil": 3}.get(args.file.stem)
if section:
    for obj in scene.objects:
        if obj.type in ("MESH", "FONT", "CURVE"):
            obj.visible_camera = obj.get("section") == section
