from studio import (
    arc,
    bolt,
    box,
    camera,
    copper,
    cyl,
    darksteel,
    gold,
    grain,
    ice,
    ink,
    jet,
    lights,
    mat,
    metal,
    plane,
    polar,
    rect,
    rod,
    scope,
    silver,
    steel,
    tire,
)

camera((0, 0, 0.41), 32, 34, 8.0)
lights("85F4E1", 0.9)
plane(mat("0D4343", 0.08, 0.63, 0, 0))
shell = metal("14555A")
ceramic = mat("DEF8ED", 0.16, 0.24)
slate = grain(mat("89A09B", 0.1, 0.62, 0, 0), 36, 0.6, 0.06)
line = mat("66D3C4", 0.38, 0.4)
back = mat("142F34", 0.4, 0.35)
# Exposed slab with ribbed bars. The slots in the section run along the bars.
with scope(group=1):
    rect((0, 0, 0.1), 4.86, 4.84, 0.18, 0.13, back, 0.036)
    rect((0, 0, 0.22), 4.78, 4.78, 0.13, 0.09, slate, 0.026)
    for x in [-1.12, 0, 1.12]:
        cyl((x, 0, 0.405), 0.088, 4.95, copper, 0.007, 36, rx=90)
        for i in range(-15, 16):
            cyl((x, i * 0.154, 0.405), 0.107, 0.029, gold, 0.005, 22, rx=85, ry=0, a=12)
        cyl((x, -2.483, 0.405), 0.07, 0.014, "FFB16B", 0.004, 30, rx=90)
    for x in [-1.84, -0.56, 0.56, 1.84]:
        w = 0.795 if abs(x) < 1 else 1.09
        box((x, 0, 0.365), (w, 4.77, 0.168), slate, 0.018)
        box((x, 0, 0.448), (w - 0.025, 4.736, 0.018), mat("196365", 0.16, 0.49, 0, 0.04), 0.008)
    for i in range(4):
        with scope(a=i * 90):
            for j in range(-21, 22):
                l = 0.115 if abs(j) % 5 == 0 else 0.048
                box((j * 0.1, -2.302 + l / 2, 0.468), (0.011, l, 0.008), line, 0)
            for x in [-2.2, 2.2]:
                bolt((x, -2.21, 0.46), 0.047)
    for r in [0.74, 1.22, 1.72]:
        arc((0, 0, 0.535), r, 0.010, line, n=108)
    for i in range(0, 360, 5):
        rod(
            polar(1.797, i, 0.537),
            polar(1.72 if not i % 30 else 1.762, i, 0.537),
            0.008,
            ice if not i % 30 else line,
            0,
            8,
        )
    arc((0, 0, 0.545), 1.73, 0.024, ice, 212, 293, 44)
with scope(group=2):
    for i in [80, 200, 320]:
        with scope(a=i):
            rect((1.976, 0, 0.534), 0.42, 0.43, 0.16, 0.07, tire, 0.015)
            rect((1.976, 0, 0.631), 0.352, 0.37, 0.053, 0.04, silver)
            box((1.976, 0, 1.102), (0.25, 0.27, 0.91), shell, 0.036)
            box((1.976, 0, 0.712), (0.268, 0.282, 0.053), ice, 0.01)
            box((1.16, 0, 1.54), (1.9, 0.28, 0.225), shell, 0.042)
            box((1.18, 0, 1.651), (1.77, 0.216, 0.049), ceramic, 0.021)
            box((1.27, 0, 1.679), (0.89, 0.035, 0.01), line, 0)
            bolt((1.958, 0, 1.678), 0.06)
            for y in [-0.143, 0.143]:
                box((1.07, y, 1.536), (1.33, 0.014, 0.045), darksteel, 0.006)
    for z, r, h, m in [
        (1.347, 0.41, 0.165, ink),
        (1.44, 0.438, 0.07, steel),
        (1.526, 0.437, 0.14, shell),
        (1.64, 0.462, 0.09, silver),
        (1.713, 0.398, 0.08, ink),
        (1.8, 0.346, 0.18, ceramic),
        (1.9, 0.314, 0.046, shell),
        (1.95, 0.187, 0.09, silver),
        (1.999, 0.121, 0.022, ink),
    ]:
        cyl((0, 0, z), r, h, m, 0.014, 56)
    rect((0, 0, 2.045), 0.74, 0.74, 0.35, 0.125, shell, 0.028)
    for z in [1.955, 2.02, 2.085]:
        rect((0, 0, z), 0.77, 0.77, 0.033, 0.11, ink)
    rect((0, 0, 2.224), 0.77, 0.77, 0.085, 0.119, ceramic, 0.016)
    for x in [-0.276, 0.276]:
        for y in [-0.276, 0.276]:
            bolt((x, y, 2.27), 0.046)
    cyl((0, 0, 2.278), 0.217, 0.043, silver)
    cyl((0, 0, 2.303), 0.176, 0.023, ink)
    cyl((0, 0, 2.33), 0.09, 0.06, steel, 0.008, 28)
    for i in [-1, 0, 1]:
        box((0.123 * i, -0.39, 2.15), (0.074, 0.019, 0.031), ice, 0.007)
    # Stepper shaft and bracket, above the sensor line.
    cyl((0, 0, 1.197), 0.096, 0.263, steel)
    cyl((0, 0, 1.109), 0.145, 0.098, ink, 0.01)
    cyl((0, 0, 1.155), 0.139, 0.021, gold, 0.004, 36)
with scope(a=-89, group=3):
    # A continuous shoe under the full PCB. The short bracket ties its two
    # edges to the drive shaft without passing through the central sensor.
    rect((0.653, 0, 0.818), 2.197, 0.317, 0.12, 0.056, shell, 0.018)
    for s in (-1, 1):
        box((0, s * 0.146, 0.955), (0.186, 0.045, 0.214), shell, 0.012)
        bolt((0, s * 0.145, 1.074), 0.027)
    rect((0, 0, 1.048), 0.25, 0.348, 0.076, 0.038, steel, 0.012)
    rect((0.649, 0, 0.892), 2.14, 0.243, 0.036, 0.028, "008260", 0.006)
    box((0.65, -0.119, 0.893), (2.083, 0.008, 0.014), gold, 0.002, n=1)
    # Fig. 6(a). Nine RM3100 positions, each with the two horizontal coils,
    # vertical coil and controller. Package details enlarged for legibility.
    for i in range(9):
        with scope((i * 0.20, 0, 0.91)):
            box((-0.03, 0.051, 0.029), (0.075, 0.071, 0.052), ink, 0.007, n=2)
            cyl((-0.022, -0.023, 0.03), 0.025, 0.062, darksteel, 0.004, 16)
            for x, y, a in [(-0.018, -0.074, 0), (0.046, -0.02, 90)]:
                with scope((x, y, 0.025), a=a):
                    box((0, 0, 0), (0.119, 0.041, 0.049), jet, 0.005, n=2)
                    for end in (-1, 1):
                        box((end * 0.052, 0, 0), (0.014, 0.043, 0.052), steel, 0.002, n=1)
            for j in (-1, 0, 1):
                y = 0.049 + j * 0.023
                box((0.034, y, 0.013), (0.032, 0.013, 0.02), ceramic, 0.002, n=1)
                box((-0.081, y, 0.013), (0.014, 0.011, 0.023), gold, 0.002, n=1)
            box((0, -0.159, -0.081), (0.061, 0.009, 0.018), ice, 0.004, n=1)
    # Communications module and the connector at opposite ends.
    rect((-0.282, 0, 0.927), 0.259, 0.193, 0.058, 0.013, ink, 0.005, n=3)
    box((-0.312, 0, 0.961), (0.154, 0.156, 0.023), steel, 0.006)
    for j in range(6):
        box((-0.19, (j - 2.5) * 0.025, 0.953), (0.045, 0.011, 0.011), gold, 0.002, n=1)
    box((1.704, 0, 0.938), (0.081, 0.162, 0.059), ceramic, 0.009)
    for j in range(5):
        box((1.735, (j - 2) * 0.028, 0.945), (0.041, 0.013, 0.036), gold, 0.002, n=1)
