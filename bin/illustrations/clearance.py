"""METRO Fig. 14. Front elevation with a fixed tire contact patch.

The two layers use the same orthographic camera. One Blender unit is 1 metre.
In the web figure the receiver travels from 15 to 35 cm above the pavement.
"""

import os

from studio import (
    area,
    args,
    box,
    camera,
    cos,
    cyl,
    darksteel,
    glow,
    grain,
    ink,
    jet,
    link,
    mat,
    mesh,
    rad,
    rect,
    rod,
    scene,
    scope,
    silver,
    sin,
    steel,
    tire,
)

scene.render.film_transparent = True
scene.render.resolution_y = round(args.size * 0.75)
camera((0, 0, 0.72), 0, 0, 2.24)
area((-3, -3, 4), 385, 2.5, "E4F2FF", sy=1.5)
area((3, -3, 2.4), 200, 2.5, "B5E8FF", sy=3.5)
area((0, -4, 0.5), 30, 4, "94CCFF", sy=0.32)
area((-0.4, 0.5, 3), 340, 5, "89CCFF", sy=1.0)
area((-2, 0.2, 0.8), 130, 3, "8CD2FF", sy=0.76)


def chassis():
    rubber = grain(mat("21262E", 0.04, 0.49), 100, 0.20, 0.003)
    for s in (-1, 1):
        with scope((s * 0.735, 0, 0.318), ry=90):
            cyl((0, 0, 0), 0.306, 0.226, tire, 0.035, 96)
            for i in range(-2, 3):
                cyl((0, 0, i * 0.044), 0.318, 0.039, rubber, 0.007, 96)
            for j in range(68):
                with scope(a=j * 360 / 68):
                    for k in [-1, 1]:
                        box((0.317, 0, k * 0.075), (0.007, 0.021, 0.062), rubber, 0.003, rx=k * 17)
        # The steering rods end behind the body at every set height.
        cyl((s * 0.62, 0.025, 0.382), 0.036, 0.244, darksteel, 0.007)
        cyl((s * 0.62, 0.025, 0.43), 0.024, 0.326, silver, 0.004)
        rod((s * 0.68, 0.04, 0.21), (s * 0.49, 0.01, 0.473), 0.028, steel)
        rod((s * 0.72, 0.08, 0.236), (s * 0.52, 0.08, 0.394), 0.043, ink)
        box((s * 0.625, 0.02, 0.243), (0.18, 0.053, 0.063), jet, 0.014)


def shell(name, rows, color, bevel):
    # Rounded shoulders between a sequence of horizontal cross sections.
    points = []
    for z, w, d, cy, radius in rows:
        for i, (x, y) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
            for k in range(9):
                a = rad(i * 90 + 11.25 * k)
                points.append(
                    ((w - radius) * x + radius * cos(a), cy + (d - radius) * y + radius * sin(a), z)
                )
    n = 36
    faces = [
        (i + n * j, (i + 1) % n + n * j, (i + 1) % n + n * (j + 1), i + n * (j + 1))
        for j in range(len(rows) - 1)
        for i in range(n)
    ]
    faces += [tuple(reversed(range(n))), tuple(range(len(points) - n, len(points)))]
    link(mesh((name, color), points, faces, color, len(faces) - 2), (0, 0, 0), color, None, bevel)


def front():
    paint = mat("3E82C1", 0.53, 0.212, 0, 0.57)
    trim = mat("122635", 0.52, 0.31)
    dark = mat("10212D", 0.23, 0.362)
    glass = mat("173852", 0.49, 0.115, 0, 0.45)
    headlight = glow("D8FAFF", 3.1)
    sensor = glow("70F7E8", 1.9)
    with scope((0, 0, 0.25)):
        shell(
            "windscreen",
            [
                (0.39, 0.828, 0.655, 0.16, 0.158),
                (0.62, 0.802, 0.584, 0.262, 0.15),
                (1.006, 0.631, 0.409, 0.491, 0.153),
                (1.042, 0.578, 0.379, 0.537, 0.18),
            ],
            glass,
            0.016,
        )
        shell("top", [(1.014, 0.634, 0.458, 0.491, 0.123), (1.07, 0.565, 0.371, 0.541, 0.165)], paint, 0.027)
        # Roof rails and windscreen edging
        for s in [-1, 1]:
            rod((s * 0.816, -0.195, 0.542), (s * 0.604, 0.168, 1.039), 0.036, paint)
            rod((s * 0.779, -0.214, 0.563), (s * 0.574, 0.150, 1.012), 0.016, dark)
            rect((s * 0.493, 0.551, 1.083), 0.057, 0.549, 0.036, 0.023, trim, 0.008)
            rect((s * 0.493, 0.548, 1.097), 0.048, 0.568, 0.018, 0.021, silver, 0.008)
            for z in [0.67, 0.679]:
                rod((s * 0.046, -0.345, z), (s * 0.622, -0.345, z + 0.011), 0.009, ink)
            box((s * 0.828, -0.202, 0.658), (0.19, 0.071, 0.057), dark, 0.022, ry=-s * 13)
            box((s * 0.921, -0.211, 0.717), (0.213, 0.151, 0.119), trim, 0.052, n=5)
            box((s * 0.92, -0.214, 0.741), (0.218, 0.169, 0.088), paint, 0.041, n=6)
            box((s * 0.926, -0.294, 0.703), (0.177, 0.019, 0.013), silver, 0.006)
        shell(
            "front",
            [
                (0.075, 0.801, 0.658, -0.092, 0.282),
                (0.155, 0.867, 0.755, -0.056, 0.264),
                (0.43, 0.892, 0.748, -0.063, 0.289),
                (0.527, 0.849, 0.687, -0.034, 0.244),
                (0.61, 0.771, 0.568, 0.019, 0.225),
                (0.665, 0.714, 0.451, 0.096, 0.195),
            ],
            paint,
            0.025,
        )
        box((0, -0.764, 0.385), (1.663, 0.127, 0.157), trim, 0.062, n=6)
        box((0, -0.836, 0.393), (1.077, 0.029, 0.03), silver, 0.014)
        box((0, -0.836, 0.342), (0.85, 0.013, 0.011), steel, 0.004)
        # Lower grille and ceramic optics
        for sign in (-1, 1):
            with scope((sign * 0.585, -0.837, 0.397), ry=-sign * 5):
                box((0, 0, 0), (0.446, 0.038, 0.142), glass, 0.018)
                box((0, -0.018, 0.047), (0.401, 0.015, 0.019), headlight, 0.008)
                box((sign * 0.193, -0.018, 0.009), (0.022, 0.019, 0.084), headlight, 0.009)
                for x in (0.014, 0.109):
                    cyl((sign * x, -0.019, -0.008), 0.044, 0.01, steel, 0.004, rx=90)
                    cyl((sign * x, -0.027, -0.008), 0.032, 0.01, headlight, 0.003, rx=90)
                box((-sign * 0.11, -0.03, -0.012), (0.111, 0.022, 0.031), steel, 0.01)
            box((sign * 0.706, -0.731, 0.185), (0.216, 0.13, 0.147), trim, 0.039)
            box((sign * 0.716, -0.796, 0.179), (0.122, 0.034, 0.025), silver, 0.011)
        rect((0, -0.724, 0.113), 1.693, 0.194, 0.094, 0.077, trim, 0.02)
        box((0, -0.785, 0.173), (1.137, 0.111, 0.191), jet, 0.044)
        for i in range(4):
            box((0, -0.849, 0.119 + 0.038 * i), (1.044 + 0.023 * i, 0.022, 0.011), darksteel, 0.004)
        for s in [-1, 1]:
            box((s * 0.455, -0.776, 0.072), (0.121, 0.141, 0.106), trim, 0.014)
        # A separate bar with the 14 evenly spaced magnetometers.
        box((0, -0.837, 0.035), (1.453, 0.11, 0.076), dark, 0.013)
        box((0, -0.897, 0.038), (1.455, 0.011, 0.067), mat("246573", 0.35, 0.265), 0.005)
        for j in range(14):
            x = (j - 6.5) * 0.100
            box((x, -0.907, 0.038), (0.078, 0.014, 0.049), jet, 0.005)
            box((x, -0.918, 0.038), (0.055, 0.013, 0.028), sensor, 0.004)
        for s in (-1, 1):
            cyl((s * 0.707, -0.91, 0.038), 0.011, 0.01, silver, 0.003, 20, rx=90)


if os.environ["ASSEMBLY"] == "tires":
    chassis()
else:
    front()
