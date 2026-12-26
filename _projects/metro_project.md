---
og_image: /assets/social/metro.jpg
og_image_alt: METRO, a vehicle reading magnetic road markings beneath snow
layout: research-project
short_title: METRO
venue: SenSys 2023
summary: A car reads magnetic road markings even when rain, snow or dust obscures the paint.
cover_scene: metro
demo_alt: Snow obscures the road markings and sign. The car detects three magnets in sequence along its path. After the third, the dashboard displays “SLOW DOWN”.
cover_art: /assets/research/covers/metro.svg
title: METRO — Magnetic Road Markings for All-weather Perception
description: A robust road surface marking system using passive magnetic tags and a low-cost magnetometer array.
img: assets/img/illustration_metro.png
importance: 3
category: work
related_publications: false
paper_key: wang2023metro
more_label: Single magnets and complete tags
featured_section: results
intro: A car reads magnets in the road even when snow hides the painted arrows.
paper: /assets/pdf/METRO_SenSys23.pdf
code: https://github.com/wjk5117/METRO
doi: https://doi.org/10.1145/3625687.3625809
interactive: research-snow.liquid
snow_trials:
  - photo: clear
    label: No snow
    alt: A straight-or-right arrow and three magnetic road markers on bare pavement.
    camera: 100
  - photo: light
    label: Light snow
    alt: A thin layer of simulated snow partly obscures the straight-or-right arrow.
    camera: 70
  - photo: heavy
    label: Heavy snow
    alt: Simulated heavy snow hides the painted arrow and the magnetic road markers.
    camera: 0
# Arrow order, forward pole of each magnet, and outcomes from §8.3 and Table 3.
arrows:
  - { name: Straight, poles: NNN, camera: [10, 8, 0] }
  - { name: Left, poles: SSS, camera: [10, 8, 0] }
  - { name: Straight or right, poles: SNS, camera: [10, 7, 0] }
# Figure 14b, rounded to whole percentages (height, line, transverse).
clearances:
  - [15, 100, 100]
  - [20, 100, 100]
  - [25, 100, 100]
  - [30, 93, 87]
  - [35, 67, 47]
materials:
  - [cpu, Sensor hardware, tree/main/PCBs, Circuit boards and assembly notes]
  - [player-play, Bench demo, blob/main/Quick_Demo/README.md, Read a magnet with one array segment and a controller]
facts:
  context: On-road evaluation
  setup: Lane lines and road symbols
  results:
    - ["> 96%", Overall accuracy, road-accuracy]
    - ["$0.17/m", Lane line materials (est.), marking-cost]
    - [1 month, Field deployment, field-test]
sections:
  - [overview, Overview]
  - [snow, Snow trials]
  - [decoder, Read a tag]
  - [method, Encoding]
  - [hardware, Vehicle hardware]
  - [results, Road tests]
  - [reproduce, Bench demo]
  - [publication, Publication]
credits: Figures from Wang et al. (SenSys 2023). The snow comparisons use Figure 19 and Table 3. The illustrated reader uses the three pole sequences from the snow trials.
---

<h2 id="overview">When the paint disappears</h2>

A layer of snow can hide a lane divider, a stop line or a turn arrow. What if the road could still communicate that information to a passing vehicle?

**METRO** pairs a set of passive magnetic tags on the road with a reader on the vehicle. The magnetic signal travels through snow, dust and water. It gives the vehicle a second way to read a marking when a camera loses sight of the paint.

{% include research-figure.liquid
   image="/assets/research/metro/overview" ext=".jpg" width=1080 height=1294
   alt="A magnetic tag exposed to rain, snow and dust, an illustrated road, and a sensor array mounted on a car"
   caption="The magnetic road markers and the vehicle’s reader. Figure 1 from our SenSys 2023 paper." %}

<h2 id="snow">When does the camera lose the arrow?</h2>

We tested three painted arrows on clear pavement and under light and heavy simulated snow. For each arrow and condition, we made ten passes at **15 mph**. A smartphone camera and a YOLOv7 detector read the paint. A sensor array under the bumper read magnets along the same path.

{% include metro-weather.liquid %}

Under light cover, the camera recognized each arrow in seven or eight of ten passes. Under heavy cover, it missed every arrow. METRO read all three markings on every pass in this test. Other speeds, cameras and snow conditions could change the outcome.

<h2 id="decoder">Three magnets, one arrow</h2>

In the snow trials, we placed **three magnets one meter apart** along the direction of travel. The reader distinguishes arrows by which pole faces forward at each position. Try flipping the middle magnet.

{% include metro-reader.liquid %}

Only the three patterns tested in the [snow trials]({{ page.paper | relative_url }}#page=11) are assigned arrows here. The animation is slowed down to show the reading order.

<h2 id="method">How magnets encode a road marking</h2>

For **lane lines**, the direction of each magnet distinguishes a solid boundary from a dashed one. A passing sensor can tell which type of line the vehicle is crossing.

An **arrow** needs more information. METRO reads both the polarity of a sequence of magnets and the ratios of the distances between them. Shifting a middle magnet changes the message without changing the total length of the tag.

{% include research-figure.liquid
   image="/assets/research/metro/encoding" ext=".jpg" width=1080 height=861
   alt="Magnet orientations along the edges of a lane and spacing between three magnets in a transverse tag"
   caption="Lane lines use polarity. Transverse markings combine polarity and spacing. Figure 3." %}

The reader detects the magnets in the sensor data and uses the vehicle’s speed and heading to estimate the distance traveled along the tag. This accounts for a car crossing the marking at an angle.

For a lane line, we estimated **$1 in materials per 6 m**, or about **$0.17 per meter**. This estimate covers the magnets and their protective shells. [Material costs]({{ page.paper | relative_url }}#page=10)
{: #marking-cost}

<h2 id="hardware">A reader under the bumper</h2>

We built a modular bar with **14 three-axis magnetometers** and installed it under the front bumper. Each road magnet sits inside a low-profile protective shell. The tags work without a battery or a connection to the vehicle.

{% include research-figure.liquid
   image="/assets/research/metro/deployment" ext=".jpg" width=1080 height=733
   alt="Sensor bars and wheel reference sensors on two cars, road installations beside a speed limit, divider and stop line, and the tag housing"
   caption="Vehicle installations, examples of road markings and the protective tag housing. Figure 9." %}

### Separating road signals from wheel noise

Rotating wheels produce a periodic magnetic signal that can obscure the brief peaks from a road tag. Two reference sensors near the front wheels measure that interference. An adaptive filter aligns the reference signals with the bumper measurements and removes the wheel contribution.

{% include research-figure.liquid
   image="/assets/research/metro/denoising" ext=".jpg" width=1080 height=870
   alt="Magnetic traces with periodic wheel noise and the filtered signal showing three distinct peaks"
   caption="Measurements before and after adaptive magnetic-field neutralization. Figure 7." %}

<h2 id="results">Road tests and operating limits</h2>

In road tests, METRO read **over 96%** of markings correctly. How far above the road can the sensors still pick up a single magnet? Use the + and − buttons or drag across the graph to compare the five heights.
{: #road-accuracy}

{% include metro-clearance.liquid %}

At 35 cm, detection fell to **67%** for lane-line magnets and **47%** for transverse markings.

### Reading a complete tag

In a separate test with a sequence of magnets, the reader decoded the tag with over **97%** accuracy through 30 cm of clearance. At 35 cm, it succeeded in **5 of 10** passes. We also decoded the test tag at 55 mph in a separate speed test. [Road tests, §7.3]({{ page.paper | relative_url }}#page=9)

After **one month** on a public road, the tags showed no visible damage or loss of magnetization. [Field deployment, §8.2]({{ page.paper | relative_url }}#page=11)
{: #field-test}

<h2 id="reproduce">A bench test before the road</h2>

The simplified demo reads magnet polarity without a vehicle or a connection to its CAN bus. It requires a physical sensor array. One segment and a controller are enough to start. The full road tests used a vehicle-mounted reader.

{% include project-resources.liquid %}

## Publication

Jike Wang, Shanmu Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang G. Shin, Xinbing Wang, Chenghu Zhou, and Dongyao Chen. 2023. **METRO: Magnetic Road Markings for All-weather, Smart Roads.** _Proceedings of the 21st ACM Conference on Embedded Networked Sensor Systems (SenSys ’23)_, 280–293. [10.1145/3625687.3625809](https://doi.org/10.1145/3625687.3625809).
