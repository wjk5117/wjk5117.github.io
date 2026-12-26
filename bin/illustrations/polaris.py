import os

from studio import (
    arc,
    args,
    bolt,
    box,
    camera,
    copper,
    cyl,
    darksteel,
    glow,
    gold,
    ice,
    ink,
    jet,
    lights,
    mat,
    metal,
    plane,
    rect,
    rod,
    scene,
    scope,
    silver,
    steel,
    tire,
    warm,
)

plan = bool(os.getenv("BIRDVIEW"))
if plan:
    scene.render.film_transparent = True
    scene.render.resolution_y = args.size
    camera((0, 0.34, 0.75), 0, 90, 4.08)
else:
    camera((0, -0.38, 0.56), 46, 35, 7.5)
lights("B0DDFF", 0.905)
if not plan:
    plane(mat("1A2553", 0.21, 0.57, 0, 0))
body = metal("7089B9", 0.305)
enamel = mat("BED2FA", 0.27, 0.35)
edge = mat("5D8CDF", 0.44, 0.28)
pcb = mat("182A5C", 0.3, 0.33)
cyan = glow("38EBFF", 2.45)
if not plan:
    with scope((0, -2.25, 0.025), group=1):
        for r in (1.13, 1.36, 1.62):
            arc((0, 0, -0.015), r, 0.009, edge)
        for angle in [0, 90, 180, 270]:
            arc((0, 0, -0.012), 1.135, 0.014, cyan, angle - 11, angle + 11, 28)
        rect((0, 0, 0.018), 1.68, 1.68, 0.083, 0.119, edge, 0.016)
        rect((0, 0, 0.066), 1.59, 1.59, 0.022, 0.074, pcb, 0.006)
        for j in [-1, 1]:
            box((j * 0.254, 0, 0.079), (0.008, 1.548, 0.008), edge, 0)
            box((0, j * 0.254, 0.079), (1.548, 0.008, 0.008), edge, 0)
        for x, y, a in [(-1, -1, 45), (-1, 1, -45), (1, 1, 90), (0, 0, 0), (1, -1, 45), (-1, 0, 135)]:
            with scope((x * 0.511, y * 0.511, 0), a=a):
                cyl((0, 0, 0.081), 0.154, 0.028, steel, 0.005, 24)
                cyl((0, 0, 0.128), 0.141, 0.085, gold, 0.013, 32)
                cyl((0, 0, 0.17), 0.13, 0.014, warm, 0.005, 28)
                box((0, 0.068, 0.18), (0.126, 0.032, 0.008), copper, 0.002)
with scope((0, 0.635, 0), group=2):
    rect((0, 0, 0.53), 2.474, 3.07, 0.319, 0.192, jet, 0.046)
    for y in (-0.88, 0.88):
        rod((-1.479, y, 0.489), (1.479, y, 0.489), 0.102, darksteel)
        for sign in (-1, 1):
            with scope((sign * 1.382, y, 0.491), ry=90 * sign):
                cyl((0, 0, 0), 0.481, 0.385, tire, 0.046, 52)
                cyl((0, 0, 0.194), 0.382, 0.031, jet, 0.012)
                cyl((0, 0, 0.199), 0.294, 0.03, silver, 0.009)
                cyl((0, 0, 0.219), 0.247, 0.041, ink, 0.008)
                cyl((0, 0, 0.251), 0.112, 0.077, body, 0.01, 12)
                for t in range(0, 360, 60):
                    with scope(a=t):
                        bolt((0.185, 0, 0.244), 0.036)
                        box((0, 0.162, 0.24), (0.047, 0.18, 0.027), body, 0.01)
                for t in range(0, 360, 12):
                    with scope(a=t):
                        box(
                            (0.475, 0, 0),
                            (0.038, 0.058, 0.304),
                            mat("1F2B40", 0.02, 0.64),
                            0.012,
                            a=0,
                            rx=-12,
                        )
    rect((0, 0, 0.81), 2.37, 3.021, 0.264, 0.174, edge, 0.043)
    rect((0, 0, 0.964), 2.406, 3.033, 0.157, 0.171, ink, 0.038)
    rect((0, -0.03, 1.146), 2.786, 3.18, 0.33, 0.22, enamel, 0.068)
    for x in [-1, 1]:
        for y in [-1, 1]:
            bolt((x * 1.182, y * 1.37 - 0.03, 1.316), 0.046)
        box((x * 1.398, -0.123, 1.135), (0.015, 1.91, 0.048), edge, 0.007)
        for i in range(7):
            rect((x * (0.812 + i * 0.055), 0.329, 1.315), 0.027, 0.886, 0.016, 0.011, ink, 0, 3)
        for i in range(3):
            cyl((x * 0.976, -0.723 - i * 0.16, 1.317), 0.042, 0.021, cyan)
    # Three concentric elements mark the top service cover, not a camera.
    cyl((0, 0, 1.346), 0.571, 0.072, body, 0.022)
    cyl((0, 0, 1.408), 0.464, 0.085, ink, 0.015)
    cyl((0, 0, 1.454), 0.407, 0.033, edge, 0.007)
    cyl((0, 0, 1.482), 0.365, 0.034, enamel, 0.01)
    for k in [-1, 0, 1]:
        box((-0.1 * k, 0.02, 1.505), (0.048, 0.336, 0.017), body, 0.005)
    box((0, -1.625, 1.119), (1.14, 0.026, 0.155), ink, 0.012)
    for j in range(5):
        box(((j - 2) * 0.19, -1.641, 1.119), (0.129, 0.037, 0.064), cyan, 0.012)
    for x in [-1, 1]:
        box((x * 0.887, -1.626, 1.127), (0.326, 0.045, 0.059), ice, 0.019)
with scope((0, -1.159, 0), group=3):
    for x in [-0.825, 0.825]:
        rect((x, 0.156, 0.48), 0.171, 0.662, 0.215, 0.032, darksteel, 0.013)
    rect((0, -0.144, 0.388), 2.84, 0.372, 0.141, 0.06, edge, 0.024)
    rect((0, -0.144, 0.489), 2.76, 0.332, 0.065, 0.029, pcb, 0.013)
    for j in range(-4, 5):
        x = j * 0.294
        for y in [-0.269, -0.021]:
            for d in [-1, 0, 1]:
                box((x + 0.056 * d, y, 0.533), (0.031, 0.056, 0.028), gold, 0.004)
        box((x, -0.144, 0.565), (0.172, 0.171, 0.1), jet, 0.017)
        box((x, -0.144, 0.616), (0.09, 0.079, 0.014), silver, 0.004)
        box((x, -0.335, 0.409), (0.123, 0.025, 0.056), cyan, 0.005)
