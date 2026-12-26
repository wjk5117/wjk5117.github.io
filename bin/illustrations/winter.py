import random

from studio import (
    area,
    args,
    ball,
    box,
    camera,
    color,
    cyl,
    glow,
    grain,
    ink,
    mat,
    plane,
    scene,
    scope,
)

"""METRO reader, static scene under the moving vehicle. Same lens as metro.py."""
scene.render.resolution_y = args.size
camera((0, 0, 0), 180, 58, 7.4)
scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.79
area((4.3, -6.1, 8.5), 1680, 3.26, "EBFAFF")
area((-4.3, 2.7, 7.2), 560, 5, "A8CFFF")


def snowpack(c1, c2, scale, bump=0.021):
    s = grain(mat(c1, 0, 0.84, 0, 0), 51, 0.55, bump)
    tree = s.node_tree
    nodes, links = tree.nodes, tree.links
    shader = nodes.get("Principled BSDF")
    n = nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = 8
    n.inputs["Roughness"].default_value = 0.83
    ramp = nodes.new("ShaderNodeValToRGB")
    for element, px, c in zip(ramp.color_ramp.elements, [0.22, 0.69], [c1, c2]):
        element.position = px
        element.color = color(c)
    co = nodes.new("ShaderNodeTexCoord")
    links.new(co.outputs["Object"], n.inputs["Vector"])
    links.new(n.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], shader.inputs["Base Color"])
    return s


snow = snowpack("98AECA", "FAFFFF", 3.57)
powder = snowpack("94B6CE", "FFFFFF", 5.55)
road = snowpack("8398AE", "E5F1FD", 3.3)
slush = snowpack("6C809C", "DCE7F3", 7)
icecoat = snowpack("7892AD", "F0FCFF", 8)
pine = mat("123E48", 0.02, 0.63, 0, 0)
bark = mat("34353D")
red = glow("FF6126", 0.62)
silverfrost = mat("C7D7ED", 0.27, 0.415)
rand = random.uniform
plane(road)
for sign in (-1, 1):
    # Quiet tracks without visible paint
    with scope((0.699 * sign, 0, 0)):
        box((0, 0, 0.001), (0.241, 12, 0.002), slush, 0)
        for x in [-0.137, 0.137]:
            box((x, 0, 0.003), (0.041, 12, 0.005), icecoat, 0)
        for k in range(-53, 54):
            for x in [-0.06, 0.06]:
                box((x, k * 0.098, 0.004), (0.118, 0.031, 0.005), icecoat, 0, a=13 if x < 0 else -13)
        for i in range(176):
            ball((rand(-0.168, 0.168), rand(-5, 5), 0.006), rand(0.006, 0.041), powder, (1, 1, 0.15), 8)
    # The snowbanks have a hard edge followed by a scattering of drift.
    with scope((sign * 3.11, 0, 0)):
        box((0, 0, -0.193), (2.77, 13, 0.86), snow, 0.183)
        for i in range(135):
            ball(
                (sign * rand(-1.519, 0.916), rand(-5.4, 5.5), 0.096),
                rand(0.114, 0.441),
                powder,
                (1.12, 1.45, 0.7),
                12,
            )
        for i in range(151):
            ball(
                (sign * rand(-1.827, -1.15), rand(-5.4, 5.5), 0.012),
                rand(0.026, 0.194),
                snow,
                (1.1, 1.52, 0.4),
                9,
            )
    for i in range(-2, 3):
        x, y = sign * 1.506, i * 2.5 + 0.83
        cyl((x, y, 0.401), 0.042, 0.801, silverfrost, 0.006, 20)
        cyl((x, y, 0.656), 0.046, 0.188, ink, 0.005, 20)
        cyl((x, y, 0.711), 0.047, 0.044, red, 0.002, 20)
        ball((x, y, 0.809), 0.056, snow, (1, 1, 0.55), 10)

    # Clusters of overlapping branches. Snow only lies on the upper faces.
    def tree(x, y, z, s):
        with scope((x, y, z), a=rand(0, 360), scale=s):
            cyl((0, 0, 0.719), 0.072, 1.481, bark, 0.002, 12, r2=0.02)
            for level in range(6):
                radius = 0.64 - 0.086 * level
                base = 0.337 + 0.207 * level
                for n in range(8):
                    with scope((0, 0, base), a=45 * n + level * 23 + rand(-9, 9), ry=rand(1, 16)):
                        length = radius * rand(0.75, 1.3)
                        cyl((length * 0.5, 0, 0), radius * 0.317, length, pine, 0, 8, ry=90, r2=0.012)
                        cyl(
                            (length * 0.485, 0.006, radius * 0.127),
                            radius * 0.31,
                            length * 0.971,
                            powder,
                            0,
                            9,
                            ry=90,
                            r2=0.022,
                        )
                        for m in (-1, 1):
                            with scope((length * 0.373, 0, 0), a=m * 28, ry=-6):
                                cyl(
                                    (0.223 * length, 0, 0.008),
                                    radius * 0.169,
                                    0.51 * length,
                                    pine,
                                    0,
                                    7,
                                    ry=90,
                                    r2=0.003,
                                )
                                cyl(
                                    (0.205 * length, 0, radius * 0.14),
                                    radius * 0.186,
                                    0.462 * length,
                                    snow,
                                    0,
                                    7,
                                    ry=90,
                                    r2=0.009,
                                )
            cyl((0, 0, 1.479), 0.081, 0.282, snow, 0.01, 8, r2=0.003)

    for k in range(9):
        tree(sign * (3.92 + rand(-0.38, 0.246)), -4.8 + k * 1.44 + rand(-0.21, 0.24), 0.19, rand(1.12, 2.43))
    for k in range(6):
        tree(sign * rand(2.4, 3), -4.54 + k * 2.12 + rand(-0.39, 0.36), 0.235, rand(0.81, 1.47))
