# Research illustrations

The site uses the committed files under `assets/research/`. Rendering tools and working files stay outside the published site. Blender is optional for normal development.

## Rebuild selected artwork

Use Python 3, Blender 4.3.2 with Cycles and DejaVu Sans Bold for the key lettering. Install FFmpeg with libwebp for the switch, and Poppler's `pdftoppm` for the paper panels. Run from the repository root with a separate staging directory.

```sh
python3 bin/illustrations/render.py /tmp/jike-proof geometry
python3 bin/illustrations/render.py /tmp/jike-proof maglens polaris --quick
python3 bin/illustrations/render.py /tmp/jike-final maglens polaris
```

The first command writes the eight WebGL models in seconds. The second also produces low-sample proofs of the two selected illustrations. Use full samples for the final images. Inspect each output before copying its files into the corresponding subfolder of `assets/research/`. The script accepts more than one target. Use `all` for a complete render or `--threads 2` for a lighter CPU load.

| Target                                                                                  | Files                                                                                    |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `maglens`, `dualstrike`, `polaris`, `metro`, `oralsense`, `mutouch`, `freeloop`, `demo` | One scene's mesh, 540 × 360 thumbnail and 1320 × 880 still                               |
| `geometry`                                                                              | The eight meshes only                                                                    |
| `overhead`                                                                              | The top view of the robot, the car and the snow scene                                    |
| `clearance`                                                                             | A fixed set of wheels and the adjustable front elevation for the ground clearance figure |
| `key`                                                                                   | Resting key and 16-frame atlas for the Hall switch figure                                |
| `switch-preview`                                                                        | Wider view of the key for the experiment index, including its preview strip              |
| `keyboard`                                                                              | Generic keyboard icon for the table of study groups                                      |
| `defense`                                                                               | Aligned images of a circuit board and the two protective layers                          |
| `shapes`, `corrosion`                                                                   | Cropped panels from Figures 19–21 in the local MagLens paper                             |

## Edit a scene

- Each plate uses a scene file named after the target. `studio.py` supplies the camera, lighting, materials and primitives. `scope(group=n)` assigns a selection group, numbered 1 through 3. Negative groups such as the ground plane appear only in the offline render.
- `export.py` writes a gzip-compressed JW02 file. The browser reads its geometry, material and camera data with `assets/js/model-renderer.js`. Keep group IDs in sync with the camera presets and layer offsets in `_data/plates.yml`. Translate new labels in `_data/zh/plates.yml`.
- Check every angle, layer separation and pick target on desktop and phone. Verify the static WebP fallback with WebGL disabled. Keep the original paper figure accessible from the viewer.
- The 3D illustrations explain the system design. Data and measurements come from the publications and their artifacts. Keep the figure numbers, citations and original author order intact. The MagLens panels use Wang et al., SenSys 2026, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The coordinates in `render.py` refer to the PDF in this repository.
- The Polaris recording uses [RawData_1.csv](https://github.com/wjk5117/Polaris/blob/04a2c388f947d4b7487404aba8c923929f7bae95/Evaluation/Data/Default_Tag/RawData_1.csv). The CSV and MIT license are in `assets/research/polaris/`. Check that the paper's units, the sample interval, the Z-axis fallback traces in `_data/polaris_trace.yml` and the reference result still agree before changing the run.

## Generate companion views

Build the site after installing the new illustrations. The following scripts use Playwright and Chromium against the local `_site/` directory. Set `CHROMIUM` if the executable is outside `/usr/bin/chromium`.

```sh
VIEW_OUTPUT=/tmp/jike-views node bin/render_views.cjs maglens
EXPERIMENT_OUTPUT=/tmp/jike-previews node bin/render_experiments.cjs maglens-corrosion
```

Omit the final argument to render all entries. The first command captures the seven preset views for each model using WebGL 2. Copy the WebPs to `assets/research/views/` when the mesh, shader, camera or layer offsets change. The second command builds posters and preview strips from the working figures. Copy these to `assets/research/previews/`. The Hall switch preview uses the Blender target above. Omit an output variable only to update the corresponding assets in place.

## Check the site

Build Jekyll and run `bundle exec ruby bin/check_site.rb`. If a thumbnail changes, regenerate both editions of the sharing images with `node bin/render_social.cjs` after the build. Set `CARD_OUTPUT` to stage those images separately for review. Rebuild after installing the images. See [the site maintenance guide](../../AGENTS.md).
