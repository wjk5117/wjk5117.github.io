from studio import (
    bolt,
    box,
    camera,
    cos,
    cyl,
    glow,
    gold,
    ink,
    lights,
    mat,
    plane,
    rad,
    rect,
    rod,
    scope,
    silver,
    sin,
    steel,
    warm,
    white,
    wire,
)

camera((0.14, 0.109, 0.47), -22, 35, 7.64)
lights("B2F9F2", 0.91)
plane(mat("92D6D1", 0.04, 0.56, 0, 0.01))
mint = mat("00A597", 0.08, 0.259)
aqua = mat("41DAC7", 0.08, 0.4)
blush = mat("FD7652", 0.09, 0.295)
deep = mat("004D70", 0.18, 0.35)
with scope((0.8, 1.086, -0.195), a=5, group=1):
    # Curved ear support and the wearable sensor board. The drawing focuses on one module.
    wire(
        [
            (1.447, 0, 0.483),
            (1.964, 0.06, 0.496),
            (2.25, 0.626, 0.489),
            (2.083, 1.066, 0.415),
            (1.079, 1.126, 0.364),
            (0.13, 1.1, 0.29),
            (-0.591, 1.066, 0.279),
        ],
        0.123,
        deep,
        False,
        True,
    )
    rect((0, 0, 0.446), 3.156, 1.741, 0.487, 0.398, white, 0.075)
    rect((0, 0, 0.684), 3.087, 1.687, 0.149, 0.352, mint, 0.034)
    rect((0, 0, 0.746), 2.924, 1.512, 0.109, 0.29, deep, 0.022)
    for m in [-1, 1]:
        for l in [-1, 1]:
            bolt((1.293 * m, 0.541 * l, 0.798), 0.06)
    for n in [-1, 0, 1]:
        for j in [-1, 1]:
            with scope((n * 0.903, 0.37 * j, 0.819)):
                rect((0, 0, 0.057), 0.453, 0.441, 0.156, 0.081, ink, 0.023)
                rect((0, 0, 0.136), 0.377, 0.372, 0.04, 0.041, steel, 0.01)
                cyl((0, 0, 0.169), 0.074, 0.039, aqua, 0.007, 20)
                for i in [-1, 1]:
                    for k in range(-1, 2):
                        box((i * 0.263, k * 0.117, 0.043), (0.07, 0.048, 0.07), gold, 0.007)
    for j in [-1, 1]:
        for k in range(4):
            box(
                (0.473 * j, 0.169 * (k - 1.5), 0.822),
                (0.083, 0.043, 0.047),
                warm if k == 2 else silver,
                0.007,
            )
with scope((-0.266, -1.088, 0.26), a=8, group=2):
    # A brush handle with a rounded head and several rows of bristles.
    rect((-1.314, 0, 0), 3.85, 0.694, 0.52, 0.329, white, 0.171)
    rect((-1.26, 0, 0.229), 3.029, 0.449, 0.13, 0.219, mint, 0.051)
    cyl((-0.196, 0, 0.323), 0.136, 0.064, silver, 0.013, 32)
    cyl((-0.196, 0, 0.361), 0.09, 0.017, aqua, 0.006, 32)
    for x in [-2.23, -2.02, -1.81, -1.6, -1.39]:
        rect((x, 0, 0.307), 0.058, 0.317, 0.023, 0.024, aqua, 0.006)
    rod((0.426, 0, 0.039), (1.59, 0, 0.137), 0.179, white, 0.039, 40)
    rect((2.086, 0, 0.143), 1.71, 0.737, 0.305, 0.33, white, 0.083)
    rect((2.103, 0, 0.299), 1.511, 0.639, 0.074, 0.26, aqua, 0.029)
    for i in range(-4, 5):
        for j in [-1, 0, 1]:
            if abs(i) == 4 and j:
                continue
            h = 0.566 + abs(i) ** 2 * 0.009
            cyl(
                (2.099 + i * 0.147, j * 0.178, 0.332 + h / 2),
                0.063,
                h,
                [mint, white, "D8FBF5", white, "2EBEE4"][abs(i)],
                0.016,
                16,
                r2=0.074,
            )
    with scope(group=3):
        cyl((1.065, 0, 0.085), 0.272, 0.416, blush, 0.046, 48, ry=86)
        cyl((1.068, 0, 0.085), 0.276, 0.123, gold, 0.02, 48, ry=86)
        for i in range(3):
            r = 0.525 + i * 0.197
            wire(
                [
                    (
                        1.05 + 0.151 * r * cos(rad(t)),
                        0.944 - 0.944 * cos(rad(t)),
                        0.311 + 0.087 * (1 - cos(rad(t))) + 1.02 * r * sin(rad(t)),
                    )
                    for t in range(0, 181, 4)
                ],
                0.021,
                glow("FFFCDF", 1.17),
            )
