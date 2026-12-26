from studio import (
    arc,
    bolt,
    box,
    camera,
    cap,
    cos,
    cyl,
    glow,
    jet,
    lights,
    mat,
    metal,
    pi,
    plane,
    rect,
    scope,
    silver,
    sin,
    steel,
    wire,
)

# A cutaway Hall-effect switch and a protective cup. The view is conceptual.
camera((0, 0, 1.26), 17, 23, 7.37)
lights("FFDDC1", 0.75)
plane(mat("D4BDA2", 0.02, 0.7, 0, 0))
alabaster = mat("FFEFDA", 0.025, 0.305)
pumpkin = mat("EC491A", 0.09, 0.229, 0, 0.33)
ember = mat("EC4609", 0.07, 0.31)
ebony = mat("24202B", 0.2, 0.27)
pcb = mat("154446", 0.2, 0.37)
brass = metal("E5A44D")
glint = glow("FF9A3A", 2)
cream = glow("FFF4D7", 1)
with scope(group=1):
    rect((0, 0.18, 0.16), 6.06, 2.87, 0.252, 0.29, alabaster, 0.07)
    rect((0, 0.18, 0.335), 5.84, 2.68, 0.17, 0.238, ebony, 0.037)
    rect((0, 0.18, 0.445), 5.745, 2.59, 0.082, 0.177, pcb, 0.023)
    for i in range(-2, 3):
        for a in [0, 180]:
            with scope(a=a):
                wire(
                    [
                        (i * 0.092, -0.27, 0.497),
                        (i * 0.092, -0.48, 0.497),
                        (0.64 + i * 0.119, -0.85, 0.497),
                        (1.37, -0.85 + i * 0.063, 0.497),
                    ],
                    0.011,
                    brass,
                )
    for i in [-1, 1]:
        for j in [-1, 1]:
            bolt((2.67 * i, 0.18 + 1.108 * j, 0.494), 0.077)
        with scope((i * 1.988, 0.28, 0.49), scale=0.79):
            rect((0, 0, 0.35), 1.76, 1.76, 0.72, 0.19, "AC957D", 0.085)
            rect((0, 0, 0.72), 1.63, 1.63, 0.24, 0.19, "6F615A", 0.05)
            with scope((0, 0, 0.807)):
                cap(alabaster, "J" if i < 0 else "L", mat("9D8C78"))
    for r in [0.70, 0.88]:
        arc((0, 0, 0.509), r, 0.012, brass, 2, 358)
    rect((0, 0, 0.595), 0.53, 0.49, 0.21, 0.042, jet, 0.015)
    for x in [-0.31, 0.31]:
        for i in [-1, 0, 1]:
            box((x, 0.133 * i, 0.556), (0.17, 0.07, 0.1), brass, 0.014)
    cyl((0, 0, 0.713), 0.11, 0.031, glint, 0.003)
    # Two rails frame the cutaway.
    for x in [-0.835, 0.835]:
        rect((x, 0, 0.578), 0.224, 1.576, 0.138, 0.09, silver, 0.028)
        for y in [-0.59, 0.59]:
            cyl((x, y, 0.94), 0.077, 0.663, "F5DECB", 0.014)
            cyl((x, y, 1.237), 0.08, 0.087, steel, 0.014)
        rect((x, 0, 1.325), 0.224, 1.576, 0.147, 0.07, alabaster, 0.032)
        for y in [-0.59, 0.59]:
            bolt((x, y, 1.404), 0.056)
with scope(group=2):
    for x in [-0.585, 0.585]:
        wire(
            [
                (x + 0.117 * cos(i * pi / 8), 0.2 + 0.117 * sin(i * pi / 8), 0.63 + i * 0.0114)
                for i in range(87)
            ],
            0.029,
            brass,
        )
    cyl((0, 0, 1.116), 0.222, 0.396, steel, 0.026)
    cyl((0, 0, 1.27), 0.242, 0.131, ember, 0.023)
    rect((0, 0, 1.552), 0.678, 0.678, 0.478, 0.134, pumpkin, 0.044)
    rect((0, 0, 1.784), 1.454, 1.374, 0.16, 0.15, ember, 0.034)
    for a in (0, 90):
        box((0, 0, 2.013), (0.786, 0.263, 0.394), pumpkin, 0.048, a)
    for r in [0.348, 0.515]:
        for a in [15, 105, 195, 285]:
            arc((0, 0, 0.828), r, 0.012, glint, a, a + 72, 20)
with scope((0, 0, 2.153), group=3):
    rect((0, 0, 0.055), 1.855, 1.852, 0.228, 0.15, ember, 0.036)
    cap(pumpkin, "K", cream)
