---
layout: research-project
short_title: METRO
venue: SenSys 2023
summary: Magnetic road markings help vehicles read lane information through rain, snow and dust.
cover_scene: metro
demo_alt: Snow obscures the road markings and sign. In this illustration, the dashboard displays “SLOW DOWN” after the car reads a magnetic tag.
cover_art: /assets/research/covers/metro.svg
title: METRO — Magnetic Road Markings for All-weather Perception
description: A robust road surface marking system using passive magnetic tags and a low-cost magnetometer array.
img: assets/img/illustration_metro.png
importance: 3
category: work
related_publications: false
bibtex: |-
  @inproceedings{10.1145/3625687.3625809,
    author    = {Wang, Jike and Wang, Shanmu and Iravantchi, Yasha and Wang, Mingke and Sample, Alanson and Shin, Kang G. and Wang, Xinbing and Zhou, Chenghu and Chen, Dongyao},
    title     = {METRO: Magnetic Road Markings for All-weather, Smart Roads},
    year      = {2023},
    isbn      = {9798400704147},
    publisher = {Association for Computing Machinery},
    address   = {New York, NY, USA},
    url       = {https://doi.org/10.1145/3625687.3625809},
    doi       = {10.1145/3625687.3625809},
    booktitle = {Proceedings of the 21st ACM Conference on Embedded Networked Sensor Systems},
    pages     = {280--293},
    numpages  = {14},
    keywords  = {magnetic sensing, all-weather road markings, magnetometer},
    location  = {Istanbul, Turkiye},
    series    = {SenSys '23}
  }
tagline: Reading road markings through snow
intro: A vehicle can read an arrow even when snow hides the paint. METRO encodes road markings in passive magnets and reads them with a sensor array under the bumper.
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
facts:
  context: On-road evaluation
  setup: Field tests of magnetic lane markings and road symbols on a test vehicle.
  results:
    - ["> 96%", Overall accuracy]
    - ["$0.17/m", Estimated marking cost]
    - [1 month, Field deployment]
sections:
  - [overview, Overview]
  - [method, Encoding]
  - [hardware, Vehicle hardware]
  - [results, Road tests]
  - [publication, Publication]
credits: Figures from Wang et al. (SenSys 2023). The snow comparison uses the straight-right arrow in Figure 19G–I and Table 3.
---

<h2 id="overview">When the paint disappears</h2>

A layer of snow can hide a lane divider, a stop line or a turn arrow. What if the road could still communicate that information to a passing vehicle?

**METRO** pairs a set of passive magnetic tags on the road with a reader on the vehicle. The magnetic signal travels through snow, dust and water. It gives the vehicle a second way to read a marking when a camera loses sight of the paint.

{% include research-figure.liquid
   image="/assets/research/metro/overview" ext=".jpg" width=1080 height=1294
   alt="A magnetic tag exposed to rain, snow and dust, an illustrated road, and a sensor array mounted on a car"
   caption="The magnetic road markers and the vehicle’s reader. Figure 1 from our SenSys 2023 paper." %}

<h2 id="method">How magnets encode a road marking</h2>

For **lane lines**, the direction of each magnet distinguishes a solid boundary from a dashed one. A passing sensor can tell which type of line the vehicle is crossing.

An **arrow** needs more information. METRO reads both the polarity of a sequence of magnets and the ratios of the distances between them. Shifting a middle magnet changes the message without changing the total length of the tag.

{% include research-figure.liquid
   image="/assets/research/metro/encoding" ext=".jpg" width=1080 height=861
   alt="Magnet orientations along the edges of a lane and spacing between three magnets in a transverse tag"
   caption="Lane lines use polarity. Transverse markings combine polarity and spacing. Figure 3." %}

The reader detects the magnets in the sensor data and uses the vehicle’s speed and heading to estimate the distance traveled along the tag. This accounts for a car crossing the marking at an angle.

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

Across the field tests, METRO interpreted road markings with an overall accuracy above **96%**. The experiments below isolate individual conditions, including one where performance dropped sharply.

<div class="table-responsive" markdown="1">

| Test             | Observation                                                                          | Conditions                                |
| :--------------- | :----------------------------------------------------------------------------------- | :---------------------------------------- |
| Ground clearance | Decoding accuracy exceeded **97%** through 30 cm and dropped to **5 of 10** at 35 cm | The reader height varied from 15 to 35 cm |
| Vehicle speed    | We decoded the test tag at **55 mph**, with reduced performance at higher speeds     | Speed sweep on a test vehicle             |
| Durability       | We observed **no damage or demagnetization** of the road tags                        | One month of field deployment             |

</div>

### Comparing magnetic and camera readings

We tested three painted arrows under three levels of simulated snow. For each combination, the car passed over the arrow **10 times at 15 mph**. A smartphone camera and a YOLOv7 detector provided the vision baseline.

For the straight-or-right arrow shown above, the camera recognized **10 of 10** passes on clear pavement, **7 of 10** with light snow and **0 of 10** with heavy snow. METRO decoded **10 of 10** in each condition. These are controlled results for a specific arrow, speed and camera model.

## Publication

Jike Wang, Shanmu Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang G. Shin, Xinbing Wang, Chenghu Zhou, and Dongyao Chen. 2023. **METRO: Magnetic Road Markings for All-weather, Smart Roads.** _Proceedings of the 21st ACM Conference on Embedded Networked Sensor Systems (SenSys ’23)_, 280–293. [10.1145/3625687.3625809](https://doi.org/10.1145/3625687.3625809).
