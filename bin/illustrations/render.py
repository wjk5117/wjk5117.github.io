"""Rebuild the original website illustrations in a staging directory.

Run from a shell with Blender on PATH. The normal Jekyll build uses the
checked-in results and never starts Blender.
"""

import argparse
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
PLATES = {
    "maglens": (192, 168),
    "dualstrike": (192, 168),
    "polaris": (180, 168),
    "metro": (192, 168),
    "oralsense": (160, 128),
    "mutouch": (160, 128),
    "freeloop": (160, 128),
    "demo": (160, 128),
}
EXTRAS = ("overhead", "clearance", "defense", "keyboard", "key", "switch-preview", "corrosion", "shapes")


def build(output, targets, threads, quick):
    with TemporaryDirectory(prefix="site-illustrations-") as scratch:
        temp = Path(scratch)

        def blender(name, path, size=540, samples=1, quality=93, **params):
            dest = output / path
            dest.parent.mkdir(exist_ok=True, parents=True)
            print("Rendering", dest, flush=True)
            env = os.environ.copy()
            for key in ("STROKE", "BIRDVIEW", "SHIELD", "ASSEMBLY", "WIDE"):
                env.pop(key, None)
            env.update(params, BLENDER_USER_RESOURCES=str(temp / "config"))
            subprocess.run(
                [
                    "blender",
                    "--factory-startup",
                    "-b",
                    "-t",
                    str(threads),
                    "--python-exit-code",
                    "5",
                    "--python",
                    str(HERE / "inside_blender.py"),
                    "--",
                    name,
                    str(dest),
                    "--size",
                    str(size),
                    "--samples",
                    str(4 if quick else samples),
                    "--quality",
                    str(quality),
                ],
                check=True,
                env=env,
            )
            if not dest.is_file() or not dest.stat().st_size:
                raise ValueError(f"Blender did not produce {dest}")

        def plate(name):
            small, large = PLATES[name]
            blender(name, f"plates/{name}.bin")
            blender(name, f"plates/{name}-th.webp", 540, small)
            blender(name, f"plates/{name}-hd.webp", 1320, large)

        def switch_preview():
            folder = output / "previews"
            folder.mkdir(exist_ok=True, parents=True)
            for frame in range(8):
                blender(
                    "switch", temp / f"wide-{frame:02}.png", 864, 146, WIDE="1", STROKE=f"{frame / 7:.6g}"
                )
            for suffix, filters, q in (
                ("", "scale=768:432:flags=lanczos", 92),
                ("-steps", "scale=512:288:flags=lanczos,tile=8x1", 87),
            ):
                subprocess.run(
                    [
                        "ffmpeg",
                        "-v",
                        "error",
                        "-y",
                        "-i",
                        str(temp / "wide-%02d.png"),
                        "-frames:v",
                        "1",
                        "-vf",
                        filters,
                        "-c:v",
                        "libwebp",
                        "-quality",
                        str(q),
                        "-compression_level",
                        "6",
                        str(folder / f"dualstrike-interactive{suffix}.webp"),
                    ],
                    check=True,
                )

        def key():
            for frame in range(16):
                blender("switch", temp / f"switch-{frame:02}.png", 1008, 144, STROKE=f"{frame / 15:.6g}")
            # Keep the details that never move in a separate still. The atlas
            # stores only the moving 512 px square in each of 16 poses.
            for label, src, filters, quality in (
                ("rest", "switch-00.png", [], 88),
                ("travel", "switch-%02d.png", ["-vf", "crop=512:512:112:16,tile=4x4"], 90),
            ):
                path = output / f"dualstrike/key-{label}.webp"
                path.parent.mkdir(exist_ok=True, parents=True)
                subprocess.run(
                    [
                        "ffmpeg",
                        "-v",
                        "error",
                        "-y",
                        "-i",
                        str(temp / src),
                        "-frames:v",
                        "1",
                        *filters,
                        "-c:v",
                        "libwebp",
                        "-quality",
                        str(quality),
                        "-compression_level",
                        "6",
                        str(path),
                    ],
                    check=True,
                )

        for name in targets:
            if name in PLATES:
                plate(name)
            elif name == "geometry":
                for item in PLATES:
                    blender(item, f"plates/{item}.bin")
            elif name == "switch-preview":
                switch_preview()
            elif name == "key":
                key()
            elif name == "keyboard":
                blender(name, "dualstrike/keyboard.webp", 360, 140)
            elif name == "clearance":
                for layer in ("tires", "car"):
                    blender(name, f"metro/clearance-{layer}.webp", 800, 144, ASSEMBLY=layer)
            elif name == "defense":
                for layer in ("board", "plate", "local"):
                    blender(name, f"dualstrike/defense-{layer}.webp", 900, 196, SHIELD=layer)
            elif name == "overhead":
                blender("polaris", "polaris/robot-plan.webp", 792, 96, BIRDVIEW="1")
                blender("metro", "metro/vehicle.webp", 560, 96, BIRDVIEW="1")
                blender("winter", "metro/forest.webp", 1080, 108, quality=88)
            elif name == "corrosion":
                extract_readings(output)
            elif name == "shapes":
                extract_shapes(output)


def extract_shapes(output):
    """Separate measurements in Figures 19 and 20 of the MagLens paper."""
    paper = HERE.parents[1] / "assets/pdf/MagLens_SenSys26.pdf"
    folder = output / "maglens/bends"
    folder.mkdir(exist_ok=True, parents=True)
    # Bounds from a 254 dpi proof of page 9. The specimens touch adjacent plots
    # in print. The corresponding clip paths are in study-plots.css.
    regions = (
        ("photo-30", 39, 43, 72, 193),
        ("photo-60", 270, 72, 106, 165),
        ("photo-90", 534, 114, 117, 116),
        ("photo-cross", 207, 315, 210, 200),
        ("scan-30", 89, 75, 152, 152),
        ("scan-60", 348, 75, 156, 156),
        ("scan-90", 644, 75, 152, 152),
        ("scan-cross", 430, 319, 196, 196),
    )
    for name, x, y, w, h in regions:
        fmt = ["-jpeg", "-jpegopt", "quality=95,optimize=y"] if name.startswith("photo") else ["-png"]
        subprocess.run(
            [
                "pdftoppm",
                "-f",
                "9",
                "-l",
                "9",
                "-singlefile",
                "-r",
                "1016",
                "-x",
                str(4 * (1130 + x)),
                "-y",
                str(4 * (250 + y)),
                "-W",
                str(4 * w),
                "-H",
                str(4 * h),
                *fmt,
                str(paper),
                str(folder / name),
            ],
            check=True,
        )


def extract_readings(output):
    """Pairs of photographs and model estimates from Wang et al. Fig. 21 (CC BY 4.0)."""
    paper = HERE.parents[1] / "assets/pdf/MagLens_SenSys26.pdf"
    folder = output / "maglens/section"
    folder.mkdir(exist_ok=True, parents=True)
    # Centres in a 400 dpi proof. Apply an identical crop and scale at all times.
    for i, x in enumerate((625, 761, 925.5, 1069, 1230, 1371.5, 1543.5, 1683.5, 1993, 2276)):
        subprocess.run(
            [
                "pdftoppm",
                "-singlefile",
                "-r",
                "1600",
                "-f",
                "10",
                "-l",
                "10",
                "-x",
                str(int((510 + x) * 4 - 48)),
                "-y",
                "1892",
                "-W",
                "96",
                "-H",
                "2136",
                "-jpeg",
                "-jpegopt",
                "quality=94,progressive=n,optimize=y",
                str(paper),
                str(folder / f"reading-{i}"),
            ],
            check=True,
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="staging directory mirroring assets/research")
    parser.add_argument("targets", nargs="+", choices=("all", "geometry", *PLATES, *EXTRAS))
    parser.add_argument("--threads", type=int, default=4)
    parser.add_argument("--quick", action="store_true", help="four-sample proofs for layout checks")
    args = parser.parse_args()
    build(
        args.output.resolve(),
        [*PLATES, *EXTRAS] if "all" in args.targets else args.targets,
        args.threads,
        args.quick,
    )
