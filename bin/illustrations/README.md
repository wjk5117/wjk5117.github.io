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

- Each plate uses a scene file named after the target. `studio.py` supplies the camera, lighting, materials and primitives. `scope(group=n)` assigns a selection group, numbered 1 through 3. Group 4 is reserved for the fixed display head in the two wearable models. It has no offset or selection target. Negative groups such as the ground plane appear only in the offline render.
- `export.py` writes a gzip-compressed JW02 file. The browser reads its geometry, material and camera data with `assets/js/model-renderer.js`. Keep group IDs in sync with the camera presets and layer offsets in `_data/plates.yml`. Translate new labels in `_data/zh/plates.yml`.
- Check every angle, layer separation and pick target on desktop and phone. Verify the static WebP fallback with WebGL disabled. Keep the original paper figure accessible from the viewer.
- The 3D illustrations explain the system design. Data and measurements come from the publications and their artifacts. Keep the figure numbers, citations and original author order intact. The MagLens panels use Wang et al., SenSys 2026, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The coordinates in `render.py` refer to the PDF in this repository.
- The Polaris recording uses [RawData_1.csv](https://github.com/wjk5117/Polaris/blob/04a2c388f947d4b7487404aba8c923929f7bae95/Evaluation/Data/Default_Tag/RawData_1.csv). The CSV and MIT license are in `assets/research/polaris/`. Check that the paper's units, the sample interval, the Z-axis fallback traces in `_data/polaris_trace.yml` and the reference result still agree before changing the run.

## Check the model against the source

The models use simplified geometry and enlarged components. The **Figure** tab keeps the research image separate from the 3D interpretation. The reference beneath the controls opens the relevant PDF page or the authors’ site. Check the PDF page index as well as the figure number when replacing a paper.

| Scene           | Reference                                                                         | Details to check                                                                                                                                                 |
| --------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OralSense       | [Authors’ overview](https://flux.chendy.tech/projects/oralsense.html), panels a–c | Ear-mounted boards beside the cheeks. The magnet is on the brush head. The model shows the brushing configuration only.                                          |
| μTouch          | [Fig. 7](../../assets/pdf/muTouch_PerCom26.pdf#page=5), panels a, b, c and e      | Three magnetometers on a board clipped above the bridge. One ring each on the thumb and index finger. Figure 1 also shows the separate scratching configuration. |
| Mobile tracking | [Fig. 2](../../assets/pdf/Demo_AdaAIoTSys24.pdf#page=2)                           | Two staggered boards with four sensors each, BLE controller, power pouch, passive magnet and Android app menu.                                                   |
| MagLens         | [Fig. 6](../../assets/pdf/MagLens_SenSys26.pdf#page=5)                            | The three-legged frame supports a motor. The nine sensor stations are spaced 2 cm apart.                                                                         |
| Polaris         | [Figs. 4 and 7](../../assets/pdf/Polaris_MobiCom24-compressed.pdf#page=5)         | The model uses the eight-disc example from Fig. 7(b). The heading trials in Fig. 19 use a different, five-magnet tag.                                            |
| METRO           | [Fig. 3(b)](../../assets/pdf/METRO_SenSys23.pdf#page=4) and §6.1                  | One three-magnet tag along the direction of travel, S–N–S, with successive gaps in a 1:2 ratio. Gold rings indicate the hidden magnets.                          |
| DualStrike      | [Fig. 3](../../assets/pdf/DualStrike_NDSS26.pdf#page=3)                           | Cutaway of a single Hall-effect key. The Figure tab shows the wider evaluation setup.                                                                            |
| FreeLoop        | [Paper](https://doi.org/10.1145/3833142.3833146)                                  | Both routes reach the same street. The 2D map and 3D view are explanatory illustrations.                                                                         |

In the μTouch paper, Figure 7(a) labels the short side of the board as 0.8 cm while the paragraph below gives 1.2 cm. The schematic follows the proportions in the text. The viewer gives the separately documented 8 mm spacing between adjacent sensors and omits the disputed board width.

Each entry in `guides` in `_data/plates.yml` starts with the group number and the label center, followed by one or two leader endpoints. All coordinates are percentages measured from the top left of the default 3:2 frame. Check that tapping every endpoint on the rendered mesh selects the same group as the label. Recheck after changing a camera, including at narrow widths.

The display head and hand in `forms/` use cropped, reoriented portions of the [MakeHuman hm08 base mesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) (Git blob `d26635e9326e3cca30778fd7b9c00062b03cce09`). Data Collection AB, Joel Palmius and Jonas Hauquier released the mesh under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) in September 2020. The scene scripts pose the hand, close the eyelids, cap the forms and subdivide their surfaces. The equipment is modeled separately.

To reproduce the higher-resolution μTouch overview from the local paper, render the same two panels of Figure 1 at six pixels per PDF point.

```sh
pdftoppm -singlefile -f 1 -l 1 -r 432 -x 1861 -y 1145 -W 1524 -H 585 -png assets/pdf/muTouch_PerCom26.pdf /tmp/muTouch_fig
```

## Generate companion views

Build the site after installing the new illustrations. The following scripts use Playwright and Chromium against the local `_site/` directory. Set `CHROMIUM` if the executable is outside `/usr/bin/chromium`.

```sh
VIEW_OUTPUT=/tmp/jike-views node bin/render_views.cjs maglens
EXPERIMENT_OUTPUT=/tmp/jike-previews node bin/render_experiments.cjs maglens-corrosion
```

Omit the final argument to render all entries. The first command captures the seven preset views for each model using WebGL 2. Copy the WebPs to `assets/research/views/` when the mesh, shader, camera or layer offsets change. The second command builds posters and preview strips from the working figures. Copy these to `assets/research/previews/`. The Hall switch preview uses the Blender target above. Omit an output variable only to update the corresponding assets in place.

## Check the site

Build Jekyll and run `bundle exec ruby bin/check_site.rb`. If a thumbnail changes, regenerate both editions of the sharing images with `node bin/render_social.cjs` after the build. Set `CARD_OUTPUT` to stage those images separately for review. Rebuild after installing the images. See [the site maintenance guide](../../AGENTS.md).
