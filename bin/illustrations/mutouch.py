from studio import (
    arc,
    ball,
    bolt,
    box,
    camera,
    cos,
    cyl,
    glow,
    gold,
    jet,
    lights,
    mat,
    metal,
    plane,
    rad,
    rect,
    scope,
    silver,
    sin,
    steel,
    wire,
)

camera((0.24, -0.216, 1.078), 23, 30, 7.528)
lights("F0D6FF", 0.916)
plane(mat("A89BCB", 0.028, 0.588, 0, 0))
frame = mat("242148", 0.29, 0.277)
rim = metal("AD9DE8", 0.31)
silicone = mat("B574E2", 0.07, 0.358)
# Rounded acetate frames with a sensor board at the temple.
with scope((0, -0.126, 0), group=1):
    for sign in [-1, 1]:
        with scope((sign * 1.245, 0, 0.961)):
            pipe = []
            for k, (x, y) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
                for i in range(10):
                    t = rad(90 * (k + i / 9))
                    pipe.append((x * 0.512 + 0.496 * cos(t), 0, y * 0.29 + 0.496 * sin(t)))
            wire(pipe, 0.1, frame, True, False, 3)
            wire([(x * 0.957, -0.031, z * 0.944) for x, y, z in pipe], 0.012, rim, True)
            box((1.082 * sign, 0.015, 0.516), (0.315, 0.199, 0.266), frame, 0.084)
            bolt((1.114 * sign, 0, 0.649), 0.062)
            for j in [-1, 1]:
                cyl((sign * 1.077 + j * 0.066, -0.081, 0.536), 0.023, 0.017, silver, 0.002, 12, rx=90)
            # Arms meet the floor at their curved ends.
            wire(
                [
                    (1.12 * sign, 0.069, 0.533),
                    (1.149 * sign, 0.895, 0.54),
                    (1.078 * sign, 2.243, 0.418),
                    (0.868 * sign, 3.07, -0.225),
                    (0.742 * sign, 3.537, -0.79),
                ],
                0.077,
                frame,
                False,
                True,
            )
            wire(
                [(1.007 * sign, 2.61, 0.207), (0.868 * sign, 3.07, -0.225), (0.742 * sign, 3.537, -0.79)],
                0.088,
                rim,
                False,
                True,
            )
            wire(
                [(sign * -0.982, 0, 0.105), (sign * -1.048, 0.103, -0.123), (sign * -1.067, 0.099, -0.289)],
                0.044,
                steel,
                False,
                True,
            )
            ball((sign * -1.06, 0.095, -0.32), 0.119, "E9DDFF", (0.59, 1, 1.81), 16)
    wire([(-0.299, -0.013, 1.208), (0, -0.093, 1.338), (0.299, -0.013, 1.208)], 0.093, frame, False, True)
with scope((2.386, 0.777, 1.424), group=2):
    rect((0, 0, 0.032), 0.64, 1.381, 0.484, 0.098, frame, 0.057)
    rect((0, 0, 0.269), 0.68, 1.427, 0.11, 0.142, rim, 0.025)
    rect((0, 0, 0.332), 0.61, 1.36, 0.051, 0.125, "312459", 0.018)
    for y in [-0.45, 0, 0.45]:
        box((0, y, 0.42), (0.31, 0.302, 0.13), jet, 0.018)
        box((0, y, 0.49), (0.204, 0.2, 0.022), silver, 0.006)
        for x in [-0.19, 0.19]:
            for i in range(-1, 2):
                box((x, y + 0.072 * i, 0.391), (0.09, 0.041, 0.038), gold, 0.004)
with scope((0.48, -1.528, 0.608), a=19, group=3):
    for i, x in enumerate([-0.664, 0.638]):
        with scope((x, (-0.217 if not i else 0), 0), a=(-12 if not i else 28), rx=90):
            for k in range(-8, 9):
                arc((0, 0, k * 0.038), 0.525, 0.079, silicone if not i else mat("9965D6", 0.05, 0.416), n=44)
            for z in [-0.218, 0.217]:
                arc((0, 0, z), 0.598, 0.021, gold, n=50)
            arc((0, 0, 0), 0.609, 0.012, glow("FFD3F8", 1.17), n=50)
