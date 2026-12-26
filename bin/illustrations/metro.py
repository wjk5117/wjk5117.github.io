import os
import random

from studio import (
    arc,
    args,
    ball,
    box,
    camera,
    cos,
    cyl,
    darksteel,
    glow,
    gold,
    grain,
    ice,
    ink,
    jet,
    lights,
    link,
    mat,
    mesh,
    plane,
    polar,
    rad,
    rect,
    rod,
    scene,
    scope,
    silver,
    sin,
    steel,
    tire,
    white,
)

# A snow-covered road section, viewed along the three magnets of a single tag.
plan = bool(os.getenv("BIRDVIEW"))
if plan:
    scene.render.film_transparent = True
    scene.render.resolution_y = args.size
    camera((0, 0, 0), 180, 58, 3.68)
else:
    camera((0, 0, 0.795), 56, 32, 9.27)
lights("C2E4FF", 0.84)
if not plan:
    plane(mat("809DB0", 0.16, 0.59, 0, 0.01))
paint = mat("2368A0", 0.38, 0.321, 0, 0.29)
windows = mat("0E2948", 0.425, 0.168, 0, 0.55)
snow = grain(mat("E6F4FF", 0.015, 0.69, 0, 0), 40, 0.33, 0.018)
track = mat("A3BDCE", 0.09, 0.64, 0, 0)
pine = mat("14434C", 0.06, 0.47)
lamp = glow("FFBC57", 2.1)
rim = mat("31455A", 0.47, 0.37)
if not plan:
    with scope(group=1):
        rect((0, 0, 0.124), 4.16, 6.6, 0.22, 0.213, ink, 0.036)
        rect((0, 0, 0.31), 4.255, 6.715, 0.195, 0.242, track, 0.02)
        rect((0, 0, 0.48), 4.255, 6.715, 0.21, 0.242, snow, 0.05)
        for sign in [-1, 1]:
            x = sign * 1.64
            rect((x, 0, 0.606), 0.944, 6.66, 0.168, 0.214, snow, 0.082)
            for y in [-2.8, -1.21, 0.38, 1.97, 2.79]:
                if sign > 0 and y > 0:
                    continue
                cyl((1.187 * sign, y, 0.774), 0.035, 0.457, rim, 0.007, 16)
                cyl((1.187 * sign, y, 0.936), 0.038, 0.117, "FF8020", 0.01, 16)
                cyl((1.187 * sign, y, 1.03), 0.045, 0.074, white, 0.005, 16)
            # Vehicle tracks stop at the front wheels.
            for d in [sign * 0.54]:
                rect((d, 2, 0.584), 0.214, 2.63, 0.012, 0.034, track, 0, 4)
                for y in range(15):
                    box((d, 0.791 + y * 0.17, 0.597), (0.186, 0.033, 0.01), snow, 0.004, a=17)
            for i in range(18):
                ball(
                    (x + random.uniform(-0.224, 0.213), random.uniform(-3, 3), 0.663),
                    random.uniform(0.145, 0.266),
                    snow,
                    (1.11, 1.25, 0.556),
                    12,
                )
        for x, y, k in [
            (-1.719, -2.44, 0.71),
            (-1.67, -1.57, 1),
            (-1.72, -0.32, 1.47),
            (-1.61, 0.79, 1.33),
            (-1.61, 1.803, 1.054),
            (-1.671, 2.567, 1.045),
            (1.67, 2.72, 0.78),
            (1.607, -2.77, 0.527),
        ]:
            with scope((x, y, 0.675), scale=k):
                cyl((0, 0, 0.29), 0.055, 0.59, ink, 0, 12)
                for z, r, h in [(0.401, 0.372, 0.611), (0.601, 0.295, 0.59), (0.841, 0.208, 0.596)]:
                    cyl((0, 0, z + 0.086), r, h, pine, 0.006, 10, r2=0.012)
                    cyl((0, 0, z + 0.153), r * 0.958, h * 0.994, snow, 0.009, 10, r2=0.01)
    with scope(group=2):
        # One transverse tag, Fig. 3(b). The car encounters S, N, S
        # in this order with d1:d2 = 1:2. Gold contours are a visual key
        # for magnets that would otherwise be hidden by the snow.
        north = mat("F15545", 0.12, 0.32, 0.27)
        south = mat("277CE0", 0.12, 0.32, 0.24)
        for y, pole in [(-0.77, south), (-1.42, north), (-2.72, south)]:
            cyl((0, y, 0.6), 0.164, 0.052, "D56B20", 0.009, 40)
            cyl((0, y, 0.639), 0.142, 0.039, lamp, 0.009, 40)
            cyl((0, y, 0.666), 0.097, 0.019, pole, 0.007, 36)
            arc((0, y, 0.61), 0.229, 0.020, "F69825", n=52)
            arc((0, y, 0.6), 0.302, 0.011, gold, n=52)
with scope((0, 0, 0) if plan else (0, 1.217, 0.592), group=3):
    # Painted shell, dark windows and bumper-mounted reader
    rect((0, 0, 0.345), 1.394, 2.815, 0.28, 0.279, ink, 0.048)
    rect((0, 0, 0.517), 1.443, 2.91, 0.422, 0.29, paint, 0.093)
    rect((0, -0.159, 0.664), 1.349, 2.423, 0.166, 0.257, paint, 0.053)
    rect((0, 0, 0.379), 1.475, 2.934, 0.085, 0.262, paint, 0.027)
    rect((0, -0.04, 0.257), 1.396, 2.813, 0.057, 0.193, darksteel, 0.017)
    for x in [-1, 1]:
        for y in [-0.886, 0.938]:
            with scope((x * 0.69, y, 0.272), ry=x * 90):
                cyl((0, 0, 0), 0.274, 0.196, tire, 0.025, 40)
                cyl((0, 0, 0.1), 0.19, 0.017, steel, 0.008, 36)
                cyl((0, 0, 0.117), 0.154, 0.015, jet, 0.005, 32)
                for t in range(0, 360, 45):
                    box(polar(0.107, t, 0.132), (0.116, 0.034, 0.018), silver, 0.007, a=t + 12)
                cyl((0, 0, 0.142), 0.073, 0.028, rim, 0.007, 20)
        rect((x * 0.576, 0.163, 0.737), 0.059, 1.822, 0.062, 0.01, silver)
        box((x * 0.665, -0.367, 0.876), (0.278, 0.156, 0.098), paint, 0.044)
        box((x * 0.716, -0.355, 0.853), (0.16, 0.135, 0.045), jet, 0.018)
        for y in [-0.048, 0.637]:
            box((x * 0.719, y, 0.591), (0.031, 0.147, 0.032), silver, 0.013)
        rect((x * 0.484, -1.387, 0.625), 0.352, 0.114, 0.102, 0.047, ice, 0.031)
        rect((x * 0.441, 1.434, 0.576), 0.415, 0.08, 0.113, 0.033, glow("F43717", 1.226), 0.021)

    def loft(rows, material):
        vs = []
        fs = []
        for z, w, front, back, r in rows:
            for x, y, offset in [(1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)]:
                for i in range(6):
                    ang = rad(offset + i * 18)
                    vs.append(
                        ((w - r) * x + cos(ang) * r, (back - r if y == 1 else -front + r) + sin(ang) * r, z)
                    )
        n = 24
        fs = [
            (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)
            for j in range(len(rows) - 1)
            for i in range(n)
        ]
        fs += [tuple(reversed(range(n))), tuple(range(len(vs) - n, len(vs)))]
        link(mesh(("loft", material), vs, fs, material, len(fs) - 2), (0, 0, 0), material, None, 0.009)

    loft(
        [
            (0.723, 0.663, 0.865, 1.156, 0.173),
            (1.081, 0.55, 0.351, 0.87, 0.156),
            (1.118, 0.524, 0.302, 0.829, 0.179),
        ],
        windows,
    )
    loft([(1.093, 0.563, 0.362, 0.867, 0.13), (1.142, 0.481, 0.29, 0.801, 0.13)], paint)
    rect((0, 0.154, 1.145), 0.703, 0.591, 0.021, 0.079, windows, 0.009)
    rect((0, 0.682, 1.147), 0.31, 0.037, 0.018, 0.01, silver, 0.009)
    for a in [-1, 1]:
        for f, b in [(-0.774, -0.268), (0.154, 0.147), (1.086, 0.769)]:
            rod((0.655 * a, f, 0.718), (0.546 * a, b, 1.113), 0.031, paint, 0.005, 12)
        rod((a * 0.417, -0.211, 1.157), (a * 0.417, 0.714, 1.157), 0.021, darksteel, 0.007, 12)
    rect((0, -1.463, 0.476), 0.746, 0.038, 0.222, 0.01, ink, 0.014)
    for j in range(-2, 3):
        box((0, -1.487, 0.482 + j * 0.038), (0.715, 0.012, 0.013), darksteel, 0.002)
    box((0, -1.473, 0.268), (1.378, 0.099, 0.097), ink, 0.02)
    # Fourteen sensors on the front bar, as in Section 6.1.
    for k in range(14):
        box(((k - 6.5) * 0.094, -1.525, 0.269), (0.061, 0.014, 0.043), ice, 0.006)
