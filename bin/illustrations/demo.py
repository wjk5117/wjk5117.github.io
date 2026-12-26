"""Mobile tracking prototype. Layout and screen after AdaAIoTSys '24, Fig. 2."""

from math import cos, sin, pi
from studio import (
    arc,
    bolt,
    box,
    camera,
    cyl,
    darksteel,
    glow,
    gold,
    ink,
    jet,
    label,
    lights,
    mat,
    metal,
    plane,
    rect,
    scope,
    silver,
    slab,
    steel,
    white,
    wire,
)
from wearable import chip, resistor

camera((0.07, -0.235, 0.225), -10, 55, 7.95)
lights("BFD0FF", 0.94)
plane(mat("536F9A", 0.06, 0.554, 0, 0))
board = mat("111728", 0.13, 0.43)
glass = mat("0E1226", 0.12, 0.272)
lilac = glow("CBA6FF", 0.49)
silk = mat("A9C2DE", 0.06, 0.58)
pin = metal("E0AE71", 0.38)
sensor = mat("549BB1", 0.38, 0.29)

# The reference photo shows the app's menu, not a measured trajectory.
with scope((-2.235, -0.02, 0), a=-7, group=1):
    rect((0, 0, 0.135), 2.353, 4.964, 0.257, 0.315, darksteel, 0.062)
    rect((0, 0, 0.235), 2.355, 4.974, 0.087, 0.312, ink, 0.025)
    rect((0, 0, 0.282), 2.221, 4.842, 0.034, 0.278, glass, 0.011)
    rect((0, 2.253, 0.301), 2.213, 0.328, 0.006, 0.164, glow("4B40E7", 0.51), 0.001)
    box((0, 2.138, 0.302), (2.206, 0.155, 0.005), glow("4B40E7", 0.51), 0.001)
    cyl((-0.853, 2.222, 0.304), 0.08, 0.013, jet, 0.003, 32)
    cyl((-0.853, 2.222, 0.312), 0.043, 0.008, darksteel, 0.002, 28)
    for i in range(4):
        h = 0.035 + 0.022 * i
        box((0.617 + 0.035 * i, 2.168 + h / 2, 0.309), (0.019, h, 0.005), white, 0.001)
    rect((0.867, 2.227, 0.309), 0.161, 0.079, 0.006, 0.022, white, 0.001)
    rect((0.867, 2.227, 0.313), 0.134, 0.054, 0.003, 0.016, glass, 0.0005)
    rect((0.848, 2.227, 0.315), 0.081, 0.036, 0.003, 0.008, white, 0.0004)

    def screen_text(x, y, name, size, tone):
        text = label((x, y, 0.313), name, size, tone)
        text.data.resolution_u = 3
        text.data.extrude = 0
        text.data.bevel_depth = 0

    screen_text(-0.685, 1.885, "MagCode", 0.179, white)
    for i, name in enumerate(
        ["CONFIGURATION", "FIND DEVICE", "REAL-TIME READING", "CALIBRATION", "TRACKING"]
    ):
        y = 1.565 - i * 0.352
        rect((0, y, 0.304), 2.153, 0.272, 0.008, 0.042, lilac, 0.002, n=5)
        screen_text(0, y, name, 0.146, glass)
    rect((0, -2.249, 0.305), 0.688, 0.04, 0.009, 0.018, silk, 0.002)
    box((1.174, 0.89, 0.164), (0.049, 0.641, 0.084), steel, 0.02)
    box((1.174, 0.175, 0.164), (0.044, 0.314, 0.084), steel, 0.02)
    rect((0, -2.476, 0.17), 0.42, 0.088, 0.086, 0.043, jet, 0.012)
    for s in (-1, 1):
        for j in range(5):
            cyl((s * (0.463 + 0.086 * j), -2.484, 0.163), 0.023, 0.033, jet, 0.003, 12, rx=90)


def cross(z, reach, radius, rounding):
    """Rounded arms with tangent, concave fillets at the four inner corners."""
    points = []
    for sign in range(4):
        for j in range(17):
            a = (j / 16 - 0.5) * pi
            x, y = reach + radius * cos(a), radius * sin(a)
            for i in range(sign):
                x, y = -y, x
            points.append((x, y))
        for j in range(13):
            a = (1.5 - j / 24) * pi
            x = radius + rounding * (1 + cos(a))
            y = radius + rounding * (1 + sin(a))
            for i in range(sign):
                x, y = -y, x
            points.append((x, y))
    slab(points, z, 0.074, board, 0.011)


def stations(z, reach):
    for q in range(4):
        with scope((0, 0, z + 0.037), a=90 * q):
            chip(reach, 0, 0, 0.179, sensor)
            for s in (-1, 1):
                resistor(reach - 0.227, s * 0.058, 0.01, 1.06)
                for x in (reach + 0.085, reach - 0.083):
                    cyl((x, s * 0.143, 0.002), 0.016, 0.006, pin, 0, 12)
                    cyl((x, s * 0.143, 0.006), 0.009, 0.004, jet, 0, 12)
                for k in range(2):
                    y = s * (0.027 + 0.024 * k)
                    wire(
                        [
                            (0.474, y, 0.001),
                            (0.764, y, 0.001),
                            (0.824, y + s * 0.048, 0.001),
                            (reach - 0.089, y + s * 0.048, 0.001),
                        ],
                        0.005,
                        darksteel,
                    )
            box((reach, 0.132, 0.005), (0.093, 0.019, 0.005), silk, 0.001)


# Four magnetometers on each level. The lower PCB is rotated 45 degrees.
with scope((0.676, 0.34, 0), group=2):
    with scope(a=45):
        cross(0.075, 1.478, 0.218, 0.181)
        stations(0.075, 1.478)
    # Bottom carrier and electronics. The controller connects to the battery
    # via two leads and sends samples wirelessly to the phone.
    rect((0, -1.421, 0.074), 2.518, 1.019, 0.075, 0.196, board, 0.01)
    rect((0, -1.478, 0.192), 1.809, 0.733, 0.062, 0.063, ink, 0.009)
    for x in (-0.807, 0.807):
        for y in (-1.744, -1.216):
            cyl((x, y, 0.145), 0.072, 0.118, gold, 0.007, 20)
            arc((x, y, 0.228), 0.058, 0.011, gold, n=24)
            bolt((x, y, 0.226), 0.037)
    for i in range(-7, 8):
        for y in (-1.78, -1.181):
            cyl((i * 0.093, y, 0.237), 0.025, 0.029, pin, 0.006, 12)
            cyl((i * 0.093, y, 0.248), 0.013, 0.013, steel, 0.004, 12)
    rect((-0.515, -1.482, 0.275), 0.487, 0.388, 0.107, 0.043, steel, 0.011)
    for j in range(7):
        for s in (-1, 1):
            box((-0.515 + 0.054 * (j - 3), -1.48 + s * 0.197, 0.248), (0.028, 0.072, 0.018), gold, 0.002, n=1)
    box((-0.053, -1.458, 0.268), (0.262, 0.257, 0.089), jet, 0.012)
    for x in (0.199, 0.297, 0.495):
        for j in range(4):
            resistor(x, -1.595 + 0.086 * j, 0.23, 1)
    rect((0.858, -1.465, 0.286), 0.214, 0.289, 0.141, 0.031, steel, 0.009)
    box((0.966, -1.465, 0.286), (0.011, 0.214, 0.068), jet, 0.004)
    box((0.531, -1.82, 0.263), (0.228, 0.161, 0.129), white, 0.016)
    for s, tone in [(-1, "66C1FF"), (1, "FA4728")]:
        cyl((s * 0.718, -1.599, 0.249), 0.042, 0.044, glow(tone, 2.9), 0.005, 20)

    for s in (-1, 1):
        for t in (-1, 1):
            x, y = s * 0.321, t * 0.321
            cyl((x, y, 0.436), 0.063, 0.662, steel, 0.008, 6)
            for h in (0.156, 0.717):
                cyl((x, y, h), 0.076, 0.065, gold, 0.009, 18)
    cross(0.79, 1.135, 0.253, 0.689)
    stations(0.79, 1.135)
    for q in range(4):
        with scope(a=90 * q):
            wire(
                [(0.342, -0.589, 0.83), (0.342, -0.342, 0.83), (0.589, -0.342, 0.83), (0.589, 0.342, 0.83)],
                0.008,
                silk,
            )
            bolt((0.314, 0.314, 0.832), 0.048)
            for i in range(-1, 2):
                cyl((0.52, i * 0.223, 0.837), 0.027, 0.016, silver, 0.004, 16)
    rect((0, 0, 0.832), 0.528, 0.518, 0.012, 0.045, jet, 0.004)

    # Power pouch and the two leads visible in the hardware photograph.
    with scope((1.978, -0.503, 0.155), a=-27):
        rect((0, 0, -0.02), 0.948, 1.159, 0.221, 0.081, steel, 0.057)
        rect((0, -0.035, -0.013), 1.014, 1.183, 0.037, 0.051, silver, 0.008)
        rect((0, -0.527, 0.0), 0.981, 0.186, 0.233, 0.078, metal("FFB022", 0.39), 0.026)
        box((0.258, -0.62, -0.014), (0.172, 0.078, 0.123), ink, 0.02)
    for s in (-1, 1):
        wire(
            [
                (0.54 + s * 0.032, -1.86, 0.264),
                (0.549 + s * 0.053, -2.092, 0.114),
                (0.887 + s * 0.036, -2.312 - s * 0.049, 0.051),
                (1.585 + s * 0.03, -2.234 - s * 0.054, 0.046),
                (2.069 + s * 0.052, -1.634, 0.074),
                (1.93 + s * 0.037, -1.143, 0.141),
            ],
            0.021,
            jet if s < 0 else "ED4234",
            False,
            True,
        )

# The separate passive cylinder on the right of the setup photo.
with scope((2.789, 1.135, 0.239), group=3):
    cyl((0, 0, 0), 0.268, 0.467, metal("D0D1C9", 0.30), 0.022, 64)
    for s in (-1, 1):
        arc((0, 0, s * 0.206), 0.267, 0.004, silver, n=64)
