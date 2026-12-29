---
og_image: /assets/social/polaris.jpg
og_image_alt: Polaris, a mobile robot reading a magnetic landmark
layout: research-project
short_title: Polaris
venue: MobiCom 2024
summary: A robot reads magnetic tags in the floor to correct its position and heading without a camera.
cover_scene: polaris
demo_alt: The sensor array reads a pattern of magnets. A ring and an arrow show the robot’s position and heading.
cover_art: /assets/research/covers/polaris.svg
title: Polaris — Vision-free Magnetic Fiducials
description: A full-stack magnetic fiducial system for mobile robots, providing reliable pose estimation and high-capacity ID encoding capabilities.
img: assets/img/illustration_polaris.png
importance: 2
category: work
related_publications: false
paper_key: wang2024polaris
featured_section: recording
intro: Robots read magnetic landmarks to find their position and heading without a camera.
paper: /assets/pdf/Polaris_MobiCom24-compressed.pdf
demo: https://www.youtube.com/watch?v=gdAEeNdMJk0
code: https://github.com/wjk5117/Polaris
doi: https://doi.org/10.1145/3636534.3690711
interactive: research-polaris.liquid
facts:
  context: Miniature car
  setup: 3 sensors · 1.6 cm square tag
  results:
    - [0.58 mm, Mean position error, miniature]
    - ["0.997°", Mean heading error, miniature]
    - [25.08 mW, Sensor array power, sensor-power]
sections:
  - [overview, Overview]
  - [recording, Sensor recording]
  - [approach, Approach angle]
  - [method, Tag design]
  - [hardware, Hardware]
  - [results, Robot trials]
  - [reproduce, Reproduction]
  - [demo, Demo]
  - [publication, Publication]
materials:
  - [chart-line, Offline evaluation, blob/main/Evaluation/README.md, Raw data and reference results for three experiments]
  - [file-code, Offline decoder, blob/main/Evaluation/Codes/sensing_offline.py, Python entry point for recorded measurements]
  - [cpu, Sensor hardware, tree/main/PCBs, Board layouts and fabrication notes]
  - [circuit-resistor, Firmware, tree/main/Codes/Arduino, Wired and Bluetooth acquisition]
credits: Figures from Wang et al. (ACM MobiCom 2024). The interactive magnet uses the eight symbols in Figure 6c.
---

<h2 id="overview">A landmark under the wheels</h2>

A warehouse robot can recognize a printed marker on the floor as long as the camera has a clear view. Dust or debris can obscure the pattern. With **Polaris**, a robot reads a magnetic marker as it passes over it, even if the surface is hidden.

Each passive marker, or _fiducial_, carries an identifier and a reference direction. The robot uses these to recognize a waypoint and correct its position and heading. The marker needs no power supply.

{% include research-figure.liquid
   original="/assets/img/illustration_polaris.png" preview="/assets/img/illustration_polaris-1400.webp" width=1400 full_width=2348 height=863
   alt="A robot with a magnetic sensing bar, a miniature car, and examples of visual and magnetic tags with equal payloads"
   caption="The sensing module on two robots and examples of 16-, 25- and 36-bit tags. Figure 1 from our MobiCom 2024 paper." %}

<h2 id="recording">One pass over a magnetic tag</h2>

Drag across this recording to compare the sensors. Each row in the color map shows how one sensor’s vertical field changed from the first sample. Select a sensor to inspect all three axes.

{% include polaris-trace.liquid %}

On this pass, the estimated position was **1.42 mm** from the reference position. The **0.58 mm** average at the top of this page comes from a separate test with the miniature car.

<h2 id="approach">Does it matter which way the robot approaches?</h2>

The robot drove over the same tag **ten times from each of five directions**. It detected all five magnets on every pass. Compare the mean errors in magnet location and robot heading.

[Compare all five directions](#headings)

These trials used the **nine-sensor car** and an 8 cm square tag. [Paper, Fig. 19]({{ page.paper | relative_url }}#page=11)

<h2 id="method">How a constellation stores an ID</h2>

Each disc is magnetized across its diameter, with the north and south poles at opposite points on the rim. Turning the disc changes the direction of its field. We use that direction to store information, a technique we call **magnetic orientation-shift keying (MOSK)**.

Each 45° step selects one of eight directions, so a single magnet can represent three bits. Eight magnets in this configuration can carry **24 bits** through orientation alone. The positions of the magnets can encode additional information.

### Reading a tag in motion

1. A row of three-axis magnetometers samples the field as the robot crosses a tag.
2. The decoder matches the measured signals to templates and estimates the position and magnetic orientation of each disc.
3. Three reference magnets establish the tag’s coordinate system. The decoder uses this reference to estimate the robot’s heading and read the symbols in the tag’s own frame.

{% include research-figure.liquid
   original="/assets/img/polaris/tag_reconstruction.png" full_width=807 height=280
   alt="Detected discs are arranged on a grid, aligned with three reference points, then assigned magnetic orientations"
   caption="Reconstructing the tag from detected positions and orientations. The eight colors represent eight magnetic directions. Figure 15." %}

<h2 id="hardware">Two sizes of sensing hardware</h2>

The robot car has a **16.9 cm** sensing bar with nine magnetometers at 2 cm intervals. A miniature car carries just **three sensors** on a 2.5 cm bar. We built both prototypes with MLX90393 magnetometers and a Bluetooth Low Energy microcontroller.

{% include research-figure.liquid
   original="/assets/img/polaris/experiment_setup.png" preview="/assets/img/polaris/experiment_setup-1400.webp" width=1400 full_width=2615 height=881
   alt="A robot car approaching an eight-centimeter tag and a miniature car next to a quarter and a ruler"
   caption="The robot car and miniature platform with their respective test markers. Figure 18." %}

<h2 id="results">Can the robot correct its course?</h2>

We placed two tags **one meter apart**. The first instructed the car to start and gave it a heading reference. The second told it to stop. We tested initial headings of 30°, 45° and 60°, then repeated the experiment with iron filings covering the markers.

{% include research-figure.liquid
   original="/assets/img/polaris/e2e_setup.png" preview="/assets/img/polaris/e2e_setup-1400.webp" width=1400 full_width=1992 height=1162
   alt="Two markers one meter apart and a sequence of robot positions showing a curved course back to the stop tag"
   caption="The robot corrects its heading after crossing the start tag and reaches the stop tag under iron filings. Figure 22." %}

The robot interpreted both tags and corrected its trajectory in all the reported runs. We also measured how interference and the size of the robot affected decoding.

<div class="table-responsive" id="miniature" markdown="1">

| Experiment                | Finding                                                             | Conditions                                                                              |
| :------------------------ | :------------------------------------------------------------------ | :-------------------------------------------------------------------------------------- |
| Nearby objects and debris | Average bit error rate of **1.3%**                                  | Seven scenarios, including a phone, metal furniture, iron filings, dirt and muddy water |
| Miniature tag             | Mean position error of **0.58 mm** and heading error of **0.997°**  | A 1.6 × 1.6 cm marker read by the miniature platform                                    |
| Eight orientations        | Bit error rate of **3.3%**                                          | Miniature car with an ESP32 decoder                                                     |
| Sensor power              | **77.22 mW** on the robot car and **25.08 mW** on the miniature car | Power drawn by the sensor arrays alone                                                  |

</div>

The **25.08 mW** figure covers the miniature car’s three magnetic sensors. It excludes power for driving the car or running the decoder. [Miniature platform and power measurements]({{ page.paper | relative_url }}#page=13)
{: #sensor-power}

The reader must pass close to the tag. A wider gap weakens the magnetic signal, so the sensor height and tag dimensions matter when fitting Polaris to another robot.

<h2 id="reproduce">Reproduce a reading without a robot</h2>

The [evaluation archive](https://github.com/wjk5117/Polaris/tree/main/Evaluation) includes ten recordings for each of three experiments. Start with the default tag to compare your output with the traces above.

{% include project-resources.liquid %}

1. Open `Evaluation/Codes` in a compatible environment with Python, NumPy and pandas. The script also loads two native libraries, `ddtw.so` and `localize.so`, from `Utils`.
2. Keep the default input, `../Data/Default_Tag/RawData_1.csv`. Set `result_txt` to a new file so the reference output stays intact.
3. Run `python3 sensing_offline.py`. Compare the tag ID, heading and position error with the first entry in `Results/Default_Tag_Exp.txt`.

<div class="artifact-credit"><i class="ti ti-rosette-discount-check" aria-hidden="true"></i><span>ACM MobiCom 2024 · Artifacts Available · Artifacts Evaluated — Functional</span></div>

## Demo

Watch the [Polaris robot demonstration](https://www.youtube.com/watch?v=gdAEeNdMJk0) to see the sensing hardware and the robot in motion.

## Publication

Jike Wang, Yasha Iravantchi, Alanson Sample, Kang G. Shin, Xinbing Wang, and Dongyao Chen. 2024. **Polaris: Accurate, Vision-free Fiducials for Mobile Robots with Magnetic Constellation.** _Proceedings of the 30th Annual International Conference on Mobile Computing and Networking (ACM MobiCom ’24)_, 1560–1574. [10.1145/3636534.3690711](https://doi.org/10.1145/3636534.3690711).
