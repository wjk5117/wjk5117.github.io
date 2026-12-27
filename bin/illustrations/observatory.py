"""Orthographic layers for Magnetic Observatory. See README for the render commands."""

import math
import os
import random
import runpy
from pathlib import Path

import bpy
from studio import (
    arc,
    area,
    args,
    ball,
    bolt,
    box,
    camera,
    cap,
    color,
    cyl,
    darksteel,
    glow,
    ice,
    ink,
    jet,
    lights,
    link,
    mat,
    mesh,
    plane,
    rect,
    rod,
    scene,
    scope,
    silver,
    white,
)

name = args.file.stem
rng = random.Random(1547)
scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_y = round(args.size * 5 / 8)
scene.cycles.max_bounces = 4
scene.cycles.transmission_bounces = 2
scene.cycles.glossy_bounces = 2
scene.cycles.diffuse_bounces = 1
scene.cycles.sample_clamp_indirect = 2.5
scene.world.node_tree.nodes.get("Background").inputs[1].default_value = 0.26


def isolate(module, groups, pivot, angle, elevation, scale):
    # Reuse exactly the models in the publication gallery. Work in object space
    # so the same orthographic projection can be used for the road and reader.
    os.environ["BIRDVIEW"] = "1"
    runpy.run_path(str(Path(__file__).parent / (module + ".py")))
    for obj in list(scene.objects):
        if obj.get("section", -1) not in groups and obj.type != "LIGHT":
            bpy.data.objects.remove(obj, do_unlink=True)
    scene.render.film_transparent = True
    scene.render.resolution_y = args.size
    camera(pivot, angle, elevation, scale)


def vehicle():
    isolate("metro", [3], (0, 0, 0), 241, 44, 4.35)
    area((4, 3, 3.3), 270, 2, "FFE6C1", sy=0.6)
    area((-5, -6, 4.5), 460, 4, "A4E4FF", sy=0.8)


def robot():
    isolate("polaris", [2, 3], (0, 0.635, 0), 300, 45, 6.05)
    area((1, 5, 2.8), 325, 3, "798EFF", sy=0.4)
    area((-4, -6, 4), 610, 2, "8AF9FF", sy=0.8)


def scanner():
    isolate("maglens", [2], (0, 0, 0.453), 0, 74, 5.48)
    area((-5, 3, 3), 424, 3, "65F3D0", sy=1.1)


def keyboard(layer):
    # An illustrative section of a keyboard. Keep the switches centered on
    # the same four rows of eight sensors as the original shielding diagram.
    if layer == "keys":
        lights("CFEDFE", 0.63)
        area((-2.8, 6.2, 4.2), 240, 1.9, "FFF8E1", sy=6.0)
        area((2.9, 5.8, 3.1), 282, 1.4, "FFDEBA", sy=6)
        porcelain = mat("F5ECE0", 0.03, 0.33)
        orange = mat("EC4A17", 0.08, 0.24, 0, 0.35)
        legend = mat("514945", 0.05, 0.46)
        frame = mat("293045", 0.48, 0.28)
        edge = mat("858FA0", 0.67, 0.32)
        rect((0, 0, 0.398), 6.52, 3.22, 0.111, 0.163, frame, 0.027)
        rect((0, 0, 0.444), 6.50, 3.20, 0.027, 0.16, edge, 0.009)
        rect((0, 0, 0.452), 6.385, 3.09, 0.025, 0.12, jet)
        for j, row in enumerate(("ZXCVBNM,", "ASDFGHJK", "QWERTYUI", "12345678")):
            for i, letter in enumerate(row):
                with scope(((i - 3.5) * 0.746, (j - 1.5) * 0.683, 0.464)):
                    rect((0, 0, 0.024), 0.505, 0.49, 0.089, 0.06, darksteel)
                    with scope((0, 0, 0.045), scale=0.303):
                        cap(
                            orange if letter == "K" else porcelain,
                            letter,
                            white if letter == "K" else legend,
                        )
    else:
        os.environ["SHIELD"] = layer
        runpy.run_path(str(Path(__file__).parent / "defense.py"))
    # A low, common orthographic view leaves room to open up all three levels.
    scene.render.resolution_y = round(args.size * 0.35)
    scene.render.film_transparent = True
    camera((0, 0, 0.30), 14, 23, 8.14)


if name in ("car", "robot", "scanner"):
    {"car": vehicle, "robot": robot, "scanner": scanner}[name]()
if name in ("keys", "board", "plate", "local"):
    keyboard(name)


def mottled(
    low, high, size, depth, relief, rough=0.68, metalness=0.0, stretch=(1, 1, 1)
):
    """Layered mineral/aggregate material in physical coordinates."""
    m = mat(low, metalness, rough, 0, 0.04).copy()
    nodes = m.node_tree.nodes
    conn = m.node_tree.links.new
    p = nodes.get("Principled BSDF")
    co = nodes.new("ShaderNodeTexCoord")
    xyz = nodes.new("ShaderNodeVectorMath")
    xyz.operation = "MULTIPLY"
    conn(co.outputs["Object"], xyz.inputs[0])
    xyz.inputs[1].default_value = stretch

    def field(s):
        n = nodes.new("ShaderNodeTexNoise")
        conn(xyz.outputs[0], n.inputs["Vector"])
        n.inputs["Scale"].default_value = s
        n.inputs["Detail"].default_value = 5
        n.inputs["Roughness"].default_value = 0.67
        return n.outputs["Fac"]

    cloud = field(size)
    ramp = nodes.new("ShaderNodeValToRGB")
    for t, e, col in zip((0.29, 0.71), ramp.color_ramp.elements, (low, high)):
        e.position, e.color = t, color(col)
    conn(cloud, ramp.inputs[0])
    conn(ramp.outputs[0], p.inputs["Base Color"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = depth
    bump.inputs["Distance"].default_value = relief
    conn(field(size * 8.5), bump.inputs["Height"])
    conn(bump.outputs["Normal"], p.inputs["Normal"])
    return m


def surface(material, height, l=10, n=192):
    """Continuous heightfield, flat and level under the interactive devices."""
    v = []
    f = []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = ((k * 2 / n - 1) * l for k in (i, j))
            v.append((x, y, height(x, y)))
            if i * j:
                k = len(v) - 1
                f.append((k - n - 2, k - n - 1, k, k - 1))
    return link(mesh(("ground", material), v, f, material, True), (0, 0, 0), material)


def road():
    camera((0, 0, 0), 61, 44, 12.85)
    scene.world.node_tree.nodes.get("Background").inputs[1].default_value = 0.32
    area((-3, 6, 7), 865, 4, "D2ECFF")
    area((5, -3, 6.4), 360, 6, "8DACEE")
    snow = mottled("9AABC4", "FFFFFF", 3.2, 0.37, 0.037, stretch=(1, 0.44, 1))
    bank = mottled("C2D3E6", "FFFFFF", 4.3, 0.17, 0.026)
    s, c = math.sin, math.cos

    def drift(x, y):
        edge = min(1, max(0, (abs(x) - 1.75 - 0.105 * s(y * 3)) * 1.08))
        track = max(0, (1 - abs(abs(x) - 0.695) * 5.6)) * (0.013 + 0.005 * c(y * 3))
        return (
            edge
            * edge
            * (3 - 2 * edge)
            * (0.36 + s(y * 2 + x) * 0.097 + 0.077 * c(x * 4 - y * 3))
            + 0.01 * s(x * 5 + c(y))
            - track
        )

    surface(snow, drift)
    bark, pine = mat("534953"), mat("284050", 0.0, 0.81)
    reflector = glow("FF9E33", 3.3)
    for side in (-1, 1):
        for i in range(7):
            with scope((side * 2.36, i * 2.74 - 8.3, 0.1), a=side * 4):
                rect((0, 0, 0.38), 0.102, 0.126, 0.735, 0.026, white, 0.022)
                box((0, 0, 0.627), (0.112, 0.14, 0.167), ink, 0.017)
                for dy in (-0.073, 0.073):
                    box((0, dy, 0.631), (0.079, 0.016, 0.093), reflector, 0.005)
                ball((0, 0, 0.765), 0.073, bank, (1, 1.17, 0.42), 12)
        for i in range(88):
            x, y = side * rng.uniform(2.28, 6.9), rng.uniform(-9, 9)
            k = rng.uniform(0.18, 0.68)
            ball((x, y, drift(x, y) - 0.11), k, bank, (1, 1.39, 0.6), 12)
        for i in range(15):
            y = i * 1.12 - 7.4 + rng.uniform(-0.35, 0.35)
            x = side * rng.uniform(3.44, 5.8)
            k = rng.uniform(0.59, 1.25) * (1 if side < 0 else 0.68)
            with scope((x, y, 0.25), a=rng.randrange(360), scale=k):
                cyl((0, 0, 1.49), 0.12, 3, bark, 0, 9, r2=0.02)
                for layer in range(6):
                    z, radius = 0.65 + layer * 0.38, 1.03 - layer * 0.137
                    cyl((0, 0, z + 0.47), radius * 0.67, 1.04, pine, 0, 10, r2=0.012)
                    with scope((0, 0, z), a=layer * 23):
                        for j in range(9):
                            with scope(a=j * 40):
                                reach = radius * rng.uniform(0.74, 1.1)
                                with scope((reach * 0.44, 0, 0.11), ry=24):
                                    ball(
                                        (0, 0, 0), reach, pine, (0.61, 0.215, 0.144), 10
                                    )
                                    ball(
                                        (0, 0, 0.104),
                                        reach,
                                        bank,
                                        (0.56, 0.204, 0.157),
                                        10,
                                    )
                cyl((0, 0, 3.03), 0.21, 0.71, bank, 0, 9, r2=0.016)


def lab():
    camera((0, 0, 0), 120, 45, 13.4)
    area((4.2, 0.75, 6.6), 580, 6, "D3C9FF", sy=1.55)
    area((-5, 1.7, 3.4), 365, 5.4, "7689FE", sy=1.1)
    area((3, -4.35, 3.5), 380, 4.8, "57AEFF", sy=0.84)
    plane(jet)
    slate = mottled("1F2843", "384668", 9, 0.16, 0.015, 0.42, 0.33)
    edge = mat("1F2542", 0.47, 0.28)
    trim = mat("576191", 0.32, 0.37)
    indicator = glow("C4A3FF", 2.3)
    for i in range(-3, 4):
        for j in range(-3, 4):
            k = 2.62
            x, y = i * k, j * k
            with scope((x, y, 0)):
                rect((0, 0, -0.082), k - 0.015, k - 0.015, 0.194, 0.049, slate, 0.015)
                for a in range(0, 360, 90):
                    with scope(a=a):
                        cyl((1.204, 1.204, 0.016), 0.043, 0.007, ink, 0.003, 18)
                        cyl((1.204, 1.204, 0.023), 0.027, 0.009, darksteel, 0.003, 6)
                        for u in [-0.655, 0, 0.655]:
                            box((1.249, u, 0.016), (0.067, 0.011, 0.002), trim, 0)
                for a in [-0.655, 0, 0.655]:
                    for b in [-0.655, 0, 0.655]:
                        box((a, b, 0.017), (0.053, 0.008, 0.002), trim, 0)
                        box((a, b, 0.017), (0.008, 0.053, 0.002), trim, 0)
    for side in (-1, 1):
        box((side * 2.72, 0, 0.022), (0.031, 18, 0.003), trim, 0)
        for i in range(-10, 11):
            box((side * 2.48, i * 0.93, 0.022), (0.06, 0.38, 0.003), trim, 0)
        with scope((side * 4.21, 0, 0), a=90 * (side - 1)):
            box((0, 0, 0.053), (0.254, 19, 0.094), ink, 0.022)
            box((0.09, 0, 0.115), (0.043, 19, 0.085), edge, 0.02)
            for i in range(-4, 5):
                rect((0, i * 2.1, 0.097), 0.077, 1.71, 0.044, 0.032, indicator)
                box((-0.23, i * 2.1, 0.027), (0.172, 0.33, 0.013), trim, 0.006)
                for j in range(6):
                    box(
                        (-0.22, i * 2.1 + 0.22 + j * 0.058, 0.027),
                        (0.145, 0.022, 0.01),
                        trim,
                        0,
                    )
            for i in range(-3, 4):
                with scope((1.18, i * 2.83, 0)):
                    rect((0, 0, 0.216), 1.45, 2.695, 0.394, 0.132, edge, 0.068)
                    rect((0, 0, 0.389), 1.32, 2.549, 0.144, 0.065, ink, 0.028)
                    rect((0, 0, 0.475), 1.29, 2.504, 0.112, 0.062, slate, 0.022)
                    for j in range(13):
                        rect(
                            (-0.13, -0.924 + j * 0.094, 0.534),
                            0.738,
                            0.051,
                            0.02,
                            0.024,
                            jet,
                            0.006,
                        )
                    for j in range(3):
                        box(
                            (-0.468 + j * 0.15, 0.989, 0.542),
                            (0.091, 0.041, 0.012),
                            ice,
                            0.003,
                        )
                    for j in [-1, 1]:
                        box(
                            (0.63, 0.708 * j, 0.544),
                            (0.19, 0.323, 0.095),
                            darksteel,
                            0.014,
                        )


if name == "road":
    road()
if name == "lab":
    lab()


def concrete(cutaway):
    camera((0, 0, 0), 0, 74, 130)
    scene.camera.location *= 4
    scene.camera.data.clip_end = 250
    area((-42, 35, 45), 37500, 56, "D9F1FA", sy=14)
    area((49, -23, 22), 23400, 38, "FFD6A2", sy=18)
    if cutaway:
        n = mottled("0D2332", "174049", 0.18, 0.28, 0.051, 0.81)
        box((0, 0, -4.55), (150, 146, 0.5), n)
        area((12, 36, 9), 6900, 52, "9CF1E9", sy=4)
        area((-13, -41, 9), 6700, 59, "FFB467", sy=5)
        bar = mat("F99E52", 0.62, 0.325, 0.21)
        rib = mat("FFD08A", 0.55, 0.3, 0.26)
        # The wall in Fig. 26. Spacing 10 cm, bar diameter 12 mm, cover 3 cm.
        for x in [-10, 0, 10]:
            rod((x, -35, -3.6), (x, 35, -3.6), 0.562, bar)
            for j in range(-40, 41):
                with scope((x, j * 0.84, -3.6), rx=90, a=22 if j % 2 else -22):
                    arc((0, 0, 0), 0.548, 0.054, rib, n=24)
            rod((x, -35, -3.05), (x, 35, -3.05), 0.047, rib)
        return
    stone = mottled("556371", "B4BBC0", 0.07, 0.65, 0.32, 0.88)
    socket = mat("4C545F", 0.27, 0.7)
    shadow = mat("253342", 0.1, 0.66)
    box((0, 0, -1.4), (170, 146, 2), shadow)
    for i in range(-1, 2):
        for j in range(-1, 2):
            x, y = 65 * i, 65 * j
            with scope((x, y, -0.343)):
                box((0, 0, 0), (64.87, 64.87, 0.68), stone, 0.112)
                for a in range(0, 360, 90):
                    with scope(a=a):
                        cyl((29.6, 29.6, 0.342), 1.07, 0.078, socket, 0.044)
                        cyl((29.6, 29.6, 0.386), 0.927, 0.048, shadow, 0.024)
                        cyl((29.6, 29.6, 0.414), 0.682, 0.107, stone, 0.041)
                        cyl((29.6, 29.6, 0.489), 0.382, 0.097, socket, 0.025, 6)
    for _ in range(890):
        x, y = rng.uniform(-70, 70), rng.uniform(-44, 44)
        r = rng.uniform(0.036, 0.159)
        ball((x, y, -r * 0.49), r, socket, (1, rng.uniform(0.42, 1.3), 0.612), 8)
    for side in [-1, 1]:
        with scope((side * 39, 0, 0)):
            box((0, 0, 0.13), (1.43, 97, 0.24), darksteel, 0.07)
            for i in range(-7, 8):
                bolt((0, i * 6.76, 0.277), 0.251)
            box((0.61 * side, 0, 0.275), (0.17, 97, 0.071), silver, 0.031)
            box((side * 1.23, 0, 0.059), (0.38, 96, 0.12), jet)
        for i in range(-30, 31):
            l = 1.17 if i % 5 == 0 else 0.47
            box(((34.6 + l / 2) * side, i, 0.028), (l, 0.068, 0.056), white, 0)


if name in ("wall", "steel"):
    concrete(name == "steel")
