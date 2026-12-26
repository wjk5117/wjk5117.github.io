import os

from studio import (
    area,
    bolt,
    box,
    camera,
    cyl,
    grain,
    jet,
    lights,
    mat,
    metal,
    rect,
    scene,
    scope,
    silver,
    steel,
    wire,
)

# Three orthographic passes aligned at the same camera. Elevation and materials
# are chosen for legibility at small sizes. This is a conceptual comparison.
piece = os.environ.get("SHIELD", "board")
assert piece in ["board", "plate", "local"]
camera((0, 0, 0.91), 20, 33, 8.14)
lights("CFEDFE", 0.64)
area((-2.8, 6.2, 4.2), 236, 1.9, "FFF8E1", sy=6.0)
area((2.9, 5.8, 3.1), 284, 1.4, "FFDEBA", sy=6)
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
pcb = mat("0C4844", 0.17, 0.435)
edge = mat("133234", 0.28, 0.28)
letter = mat("A9CDBF", 0.14, 0.33)
pads = metal("E8A65B")
strip = mat("428678", 0.39, 0.41)
foil = grain(mat("F6AC42", 0.69, 0.305), 135, 0.09, 0.0032)
foil_edge = metal("CA6718", 0.28)
foil_top = metal("FCD380", 0.27)
X, Y = 6.52, 3.22
if piece == "board":
    rect((0, 0, 0.07), X, Y, 0.126, 0.163, edge, 0.028)
    rect((0, 0, 0.151), X - 0.032, Y - 0.032, 0.048, 0.156, pcb, 0.011)
    for i in [-1, 1]:
        for j in [-1, 1]:
            x, y = 3.036 * i, 1.40 * j
            cyl((x, y, 0.179), 0.116, 0.023, pads, 0.006)
            bolt((x, y, 0.19), 0.081)
        for j in range(-8, 9):
            box((i * (2.03 + j * 0.098), -1.48, 0.181), (0.064, 0.163, 0.012), pads, 0.005)
        for j in range(-2, 3):
            x = i * 3.106
            y = j * 0.476
            box((x, y, 0.191), (0.167, 0.089, 0.032), steel, 0.008)
            box((x, y, 0.20), (0.115, 0.097, 0.044), jet, 0.009)
        box((i * 2.736, 1.428, 0.183), (0.197, 0.061, 0.014), letter, 0.005)
        for k in range(2):
            wire(
                [
                    (i * 3.03, -1.21 + 0.054 * k, 0.184),
                    (i * 3.03, 0.981 - 0.05 * k, 0.184),
                    (i * 2.70, 1.303 - 0.05 * k, 0.184),
                    (i * 2.436, 1.303 - 0.05 * k, 0.184),
                ],
                0.008,
                strip,
            )
    for y in (-1.42, 1.42):
        for j in range(11):
            x = 0.175 * (j - 5)
            cyl((x, y, 0.18), 0.042, 0.018, pads, 0.004, n=16)
            cyl((x, y, 0.19), 0.019, 0.006, jet, 0.001, n=12)
    for i in range(8):
        for j in range(4):
            with scope(((i - 3.5) * 0.746, (j - 1.5) * 0.683, 0.176)):
                for q in [-1, 1]:
                    for k in [-1, 0, 1]:
                        wire(
                            [
                                (q * 0.085, k * 0.058, 0.009),
                                (q * 0.214, k * 0.058, 0.009),
                                (q * (0.276 + 0.024 * k), (0.216 + 0.035 * k) * q, 0.009),
                                (q * 0.377, (0.216 + 0.035 * k) * q, 0.009),
                            ],
                            0.009,
                            strip,
                        )
                        box((q * 0.123, 0.061 * k, 0.03), (0.107, 0.032, 0.05), silver, 0.005)
                    wire(
                        [
                            (-0.201 * q, 0.076 * q, 0.012),
                            (-0.201 * q, 0.147 * q, 0.012),
                            (-0.124 * q, 0.147 * q, 0.012),
                        ],
                        0.009,
                        letter,
                    )
                    cyl((0.244 * q, -0.189 * q, 0.015), 0.026, 0.017, pads, 0.002, n=16)
                rect((0, 0, 0.063), 0.217, 0.204, 0.104, 0.034, jet, 0.014, n=4)
                cyl((-0.06, 0.054, 0.116), 0.017, 0.005, letter, 0.001, n=16)
elif piece == "plate":
    rect((0, 0, 0.354), 6.37, 3.07, 0.108, 0.176, foil_edge, 0.023)
    rect((0, 0, 0.399), 6.375, 3.075, 0.072, 0.174, foil, 0.022)
    rect((0, 0, 0.429), 6.245, 2.945, 0.036, 0.125, foil_top, 0.015)
    rect((0, 0, 0.443), 6.204, 2.904, 0.018, 0.12, foil, 0.008)
    for x in [-2.97, 2.97]:
        for y in [-1.321, 1.321]:
            cyl((x, y, 0.457), 0.094, 0.016, foil_edge, 0.004)
            bolt((x, y, 0.466), 0.072, foil_top)
else:
    for i in range(8):
        for j in range(4):
            with scope(((i - 3.5) * 0.746, (j - 1.5) * 0.683, 0.297)):
                rect((0, 0, 0.041), 0.262, 0.26, 0.081, 0.048, foil_edge, 0.015)
                rect((0, 0, 0.079), 0.268, 0.263, 0.045, 0.041, foil, 0.013)
                rect((0, 0, 0.102), 0.223, 0.218, 0.011, 0.032, foil_top, 0.004)
