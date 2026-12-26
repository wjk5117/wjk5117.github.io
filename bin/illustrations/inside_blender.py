"""Internal entry point used by render.py in a clean Blender process."""

import runpy
import sys
from pathlib import Path

import bpy

base = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(base))
from studio import args, scene

# Each scene builds objects using the same materials, coordinate system and
# named sections. WebGL uses their evaluated meshes, Cycles the full scene.
runpy.run_path(str(base / (args.name + ".py")))
if args.file.suffix == ".bin":
    runpy.run_path(str(base / "export.py"))
else:
    scene.render.filepath = str(args.file)
    bpy.ops.render.render(write_still=True)
