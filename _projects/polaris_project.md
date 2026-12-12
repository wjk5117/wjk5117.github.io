---
layout: research-project
short_title: Polaris
venue: MobiCom 2024
summary: Magnetic markers help robots identify landmarks and estimate their pose without a camera.
cover_scene: polaris
demo_alt: The sensor array reads a pattern of magnets. A ring and an arrow show the robot’s position and heading.
cover_art: /assets/research/covers/polaris.svg
title: Polaris — Vision-free Magnetic Fiducials
description: A full-stack magnetic fiducial system for mobile robots, providing reliable pose estimation and high-capacity ID encoding capabilities.
img: assets/img/illustration_polaris.png
importance: 2
category: work
related_publications: false
bibtex: |-
  @inproceedings{Polaris_MobiCom24,
    author = {Wang, Jike and Iravantchi, Yasha and Sample, Alanson and Shin, Kang G. and Wang, Xinbing and Chen, Dongyao},
    title = {Polaris: Accurate, Vision-free Fiducials for Mobile Robots with Magnetic Constellation},
    booktitle = {Proceedings of the 30th Annual International Conference on Mobile Computing and Networking},
    year = {2024},
    isbn = {9798400704895},
    publisher = {Association for Computing Machinery},
    address = {New York, NY, USA},
    url = {https://doi.org/10.1145/3636534.3690711},
    doi = {10.1145/3636534.3690711},
    pages = {1560--1574},
    numpages = {15},
    keywords = {magnetic sensing, fiducial system, magnetometer},
    location = {Washington D.C., DC, USA},
    series = {ACM MobiCom '24}
  }
tagline: Landmarks a robot can read without a camera
intro: A pattern of tiny magnets tells a robot which landmark it has reached, where it is relative to the marker, and which way it faces.
paper: /assets/pdf/Polaris_MobiCom24-compressed.pdf
demo: https://www.youtube.com/watch?v=gdAEeNdMJk0
code: https://github.com/wjk5117/Polaris
doi: https://doi.org/10.1145/3636534.3690711
interactive: research-polaris.liquid
facts:
  context: Miniature car
  setup: A three-sensor array reads a 1.6 × 1.6 cm marker with three magnets.
  results:
    - [0.58 mm, Mean position error]
    - ["0.997°", Mean heading error]
    - [25.08 mW, Sensor array power]
sections:
  - [overview, Overview]
  - [method, Tag design]
  - [hardware, Hardware]
  - [results, Robot trials]
  - [demo, Demo]
  - [publication, Publication]
credits: Figures from Wang et al. (ACM MobiCom 2024). The interactive magnet uses the eight symbols in Figure 6c.
---

<h2 id="overview">A landmark under the wheels</h2>

A warehouse robot can recognize a printed marker on the floor as long as the camera has a clear view. Dust or debris can obscure the pattern. With **Polaris**, a robot reads a magnetic marker as it passes over it, even if the surface is hidden.

Each passive marker, or _fiducial_, carries an identifier and a reference direction. The robot uses these to recognize a waypoint and correct its position and heading. The marker needs no power supply.

{% include research-figure.liquid
   original="/assets/img/illustration_polaris.png" preview="/assets/img/illustration_polaris-1400.webp" width=1400 full_width=2348 height=863
   alt="A robot with a magnetic sensing bar, a miniature car, and examples of visual and magnetic tags with equal payloads"
   caption="The sensing module on two robots and examples of 16-, 25- and 36-bit tags. Figure 1 from our MobiCom 2024 paper." %}

<h2 id="method">How a constellation stores an ID</h2>

A disc magnet has a north and a south pole. With the poles on opposite sides of the disc, rotating it changes the direction of the magnetic field. We call this encoding scheme **magnetic orientation-shift keying (MOSK)**.

Try rotating the disc at the top of this page. Each 45° step selects one of eight directions, so a single magnet can represent three bits. Eight magnets in this configuration can carry **24 bits** through orientation alone. The positions of the magnets can encode additional information.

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

<div class="table-responsive" markdown="1">

| Experiment                | Finding                                                             | Conditions                                                                              |
| :------------------------ | :------------------------------------------------------------------ | :-------------------------------------------------------------------------------------- |
| Nearby objects and debris | Average bit error rate of **1.3%**                                  | Seven scenarios, including a phone, metal furniture, iron filings, dirt and muddy water |
| Miniature tag             | Mean position error of **0.58 mm** and heading error of **0.997°**  | A 1.6 × 1.6 cm marker read by the miniature platform                                    |
| Eight orientations        | Bit error rate of **3.3%**                                          | Miniature car with an ESP32 decoder                                                     |
| Sensor power              | **77.22 mW** on the robot car and **25.08 mW** on the miniature car | Power drawn by the sensor arrays alone                                                  |

</div>

The reader must pass close to the tag. A wider gap weakens the magnetic signal, so the sensor height and tag dimensions matter when fitting Polaris to another robot.

## Demo

Watch the [Polaris robot demonstration](https://www.youtube.com/watch?v=gdAEeNdMJk0) or explore the [project code](https://github.com/wjk5117/Polaris).

## Publication

Jike Wang, Yasha Iravantchi, Alanson Sample, Kang G. Shin, Xinbing Wang, and Dongyao Chen. 2024. **Polaris: Accurate, Vision-free Fiducials for Mobile Robots with Magnetic Constellation.** _Proceedings of the 30th Annual International Conference on Mobile Computing and Networking (ACM MobiCom ’24)_, 1560–1574. [10.1145/3636534.3690711](https://doi.org/10.1145/3636534.3690711).
