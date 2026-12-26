"""A single generic keyboard glyph for comparing the three study populations.

The same shape stands for every device. No brand or tested layout is implied.
"""

from studio import box, camera, lights, mat, metal, rect, scene

scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_y = scene.render.resolution_x * 5 // 8
camera((0, 0, 0.24), -16, 52, 6.29)
lights("FFF0D6", 0.62)
oat = mat("FFEFD6", 0.02, 0.42)
sand = mat("D7BDA1", 0.08, 0.38)
frame = mat("18423F", 0.28, 0.33)
gasket = mat("241F1D", 0.11, 0.44)
coral = mat("ED531F", 0.12, 0.24)
trim = metal("DEA354")

rect((0, 0, 0.12), 5.73, 2.175, 0.24, 0.143, frame, 0.052)
rect((0, 0, 0.245), 5.735, 2.18, 0.059, 0.14, trim, 0.014)
rect((0, 0, 0.298), 5.77, 2.195, 0.11, 0.139, frame, 0.026)
rect((0, 0, 0.354), 5.539, 1.983, 0.035, 0.066, gasket, 0.009)
# The alternating row lengths and offset spacebar remain legible at 75 px.
rows = (
    [1] * 13 + [2],
    [1.5] + [1] * 12 + [1.5],
    [1.75] + [1] * 11 + [2.25],
    [2.25] + [1] * 10 + [1.75, 1],
    [1.25] * 3 + [6.25, 1, 1, 1, 1, 1],
)
for i, row in enumerate(rows):
    assert sum(row) == 15
    u = -7.5
    for j, length in enumerate(row):
        base = oat if length == 1 else sand
        if i == 0 and j == 0 or i == 2 and j == len(row) - 1 or length > 5:
            base = coral
        x = (u + length / 2) * 0.365
        y = (2 - i) * 0.384
        w = length * 0.365 - 0.038
        box((x, y, 0.461), (w, 0.344, 0.178), base, 0.046)
        u += length
