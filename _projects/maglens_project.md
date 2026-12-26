---
og_image: /assets/social/maglens.jpg
og_image_alt: MagLens, a rotating sensor array imaging steel through concrete
layout: research-project
more_label: Scanner components and calibration
featured_section: hardware
intro: A handheld scanner maps the shape and depth of steel through concrete.
paper: /assets/pdf/MagLens_SenSys26.pdf
demo: https://www.youtube.com/watch?v=kVdnaYOYC8w
doi: https://doi.org/10.1145/3774906.3802749
comparison:
  photo: /assets/research/maglens/scanner.jpg
  photo_alt: An operator holds the MagLens scanner against a concrete test wall.
  result: /assets/research/maglens/result.jpg
  result_alt: The stitched magnetic image reveals three vertical steel bars in the wall.
  caption: Two views of the same wall experiment (Fig. 26c–d).
  context: Wall experiment
  setup: 60 × 60 cm wall · 3 rebars
  results:
    - [0.94, Contour IoU, wall]
    - ["< 3.5 mm", Depth error, wall-accuracy]
    - ["12 min", Total inspection time, inspection-time]
sections:
  - [overview, Overview]
  - [hardware, Scanner design]
  - [wall, Wall experiment]
  - [corrosion, Corrosion]
  - [buildings, Building walls]
  - [method, Imaging method]
  - [results, Performance]
  - [demo, Demo]
  - [publication, Publication]
building_walls:
  - name: Wall A
    photo: /assets/research/maglens/wall-a.jpg
    alt: A locator with an enlarged readout and the reconstructed contour of a vertical rebar.
    locator: [16, 39]
    maglens: [14.8, "41.0"]
  - name: Wall B
    photo: /assets/research/maglens/wall-b.jpg
    alt: A locator against a wall and the wider vertical bar imaged by MagLens.
    locator: [20, 15]
    maglens: [22.6, 15.7]
short_title: MagLens
venue: SenSys 2026
summary: A handheld scanner traces the outline of steel bars and measures how deep they lie in concrete.
cover_scene: maglens
demo_alt: A sensor array rotates over concrete to reveal the steel bars beneath the surface.
cover_art: /assets/research/covers/maglens.svg
title: MagLens — Mobile Magnetic Imaging
description: A portable magnetic imaging system that reveals the contours and depth of hidden ferrous structures, from steel rebars to iron pipes.
img: assets/img/maglens/overview.png
importance: 0
category: work
related_publications: false
paper_key: wang2026maglens
credits: "Figures adapted from Wang et al. (SenSys 2026), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The interactive comparisons use crops from Figures 19–21, 26 and 27."
---

<h2 id="overview">Beyond locating a bar</h2>

A rebar locator can tell an inspector the position and depth of a steel bar. Could a handheld instrument also show where the bar bends or where corrosion has thinned it?

Steel retains a weak magnetic field. Its pattern depends on the shape of the object and its distance from the surface. We built MagLens to measure that pattern through concrete and reconstruct the steel beneath it.

{% include maglens-shapes.liquid %}

<h2 id="hardware">Why rotate nine sensors?</h2>

Nine sensors, spaced 2 cm apart, can sweep a larger area by rotating.

{% include maglens-coverage.liquid %}

As the arm turns, sensor axes rotate and the outer sensors travel farther between readings. We correct for orientation and interpolate between rings.

The prototype weighs **922.4 g**. A stepper motor turns a **21.4 × 1.8 cm** board carrying nine RM3100 magneto-inductive sensors. Bluetooth Low Energy streams the readings to a computer.

{% include research-figure.liquid
   image="/assets/research/maglens/hardware" ext=".jpg" width=1080 height=599
   alt="Nine-sensor RM3100 board, stepper motor and fixture components, and assembled MagLens scanning platform"
   caption="The sensor array, modular rotation mechanism, and assembled platform. Figure 6 from the paper." %}

<h2 id="wall">Nine scans of a concrete wall</h2>

We built a **60 × 60 cm** test wall with three vertical steel bars, each 12 mm in diameter. We spaced them 10 cm apart under 3 cm of concrete. Knowing the layout let us check the finished image against the actual steel.

{% include research-figure.liquid
   image="/assets/research/maglens/wall" ext=".jpg" width=1080 height=498
   alt="Concrete wall testbed, overlapping scan plan, handheld scanning, and stitched reconstruction showing three embedded rebars"
   caption="From a planned sequence of local scans to a stitched image of concealed reinforcement. Figure 26 from the paper." %}

<figure class="inspection-time" id="inspection-time">
  <div class="inspection-total"><strong>12 minutes</strong> from marking to the last scan</div>
  <div class="inspection-track">
    <span><b>4 min</b> Mark centers</span>
    <span><b>8 min</b> Scan all nine positions</span>
  </div>
  <figcaption>Time for the 60 × 60 cm test wall. <a href="{{ page.paper | relative_url }}#page=11">Paper, §7.9 <i class="ti ti-arrow-up-right" aria-hidden="true"></i></a></figcaption>
</figure>

At each mark, the scanner made one full turn. We used the distances between marks to align the nine images. The composite recovered all three bars with a **contour IoU of 0.94** and **depth error below 3.5 mm**. IoU measures the overlap between the reconstructed and known outlines. A perfect match scores 1.
{: #wall-accuracy}

<h2 id="corrosion">Tracking corrosion over 72 hours</h2>

During an accelerated corrosion experiment, we compared the reconstructed diameter of a rebar with caliper measurements. The largest difference was **1 mm**. The images show where the bar narrowed over 72 hours.

{% include maglens-corrosion.liquid %}

{% include research-figure.liquid
   image="/assets/research/maglens/corrosion" ext=".jpg" width=1080 height=597
   alt="Accelerated corrosion experiment and rebar photographs paired with reconstructed contours at 0, 18, 36, 54, and 72 hours"
   caption="Measured and reconstructed rebar cross sections throughout the corrosion experiment. Figure 21 from the paper." %}

<h2 id="buildings">What changes in a building?</h2>

We inspected two building walls where drilling to verify the steel dimensions was impractical. We compared MagLens with a commercial rebar locator at the same positions. The readings below show how closely the instruments agreed. The true dimensions remain unknown.

{% include maglens-walls.liquid %}

<h2 id="method">From field measurements to an image</h2>

The same sensor array can capture the bend of a pipe or a change in the diameter of a corroded bar. The challenge is that two pieces of steel with the same shape can retain very different magnetic fields.

{% include research-figure.liquid
   image="/assets/research/maglens/overview" ext=".jpg" width=1000 height=909
   alt="Handheld MagLens scanner and reconstructed contours of a metal stud, iron pipe, corroded rebar, and bent rebar"
   caption="MagLens combines a handheld scanner with geometric reconstruction and structural condition assessment. Figure 1 from our SenSys 2026 paper." %}

### Training with real and simulated steel

We divided each object into small magnetized segments and simulated their combined field. For a given shape, we varied the strength and direction of magnetization, the depth, the placement and the number of objects. This helped the model learn which features of the signal come from geometry.

The training set contained **26,568 synthetic samples and 720 real samples**. We used the real measurements, 2.6% of the total, to adapt the model to physical objects.

### Estimating shape and depth together

Each scan becomes a **256 × 256 × 3** map of the magnetic field along three axes. A U-shaped CNN with a Swin Transformer bottleneck predicts a contour mask and the distance from the sensor to the object. That distance lets us scale the mask to physical dimensions.

{% include research-figure.liquid
   image="/assets/research/maglens/pipeline" ext=".png" width=1080 height=828
   alt="Three-axis magnetic maps enter a CNN encoder, Swin Transformer bottleneck, and decoder to predict a contour mask and cover depth"
   caption="Joint contour reconstruction and depth estimation from three-axis magnetic measurements. Figure 13 from the paper." %}

<h2 id="results">How far can MagLens see?</h2>

The magnetic field weakens rapidly with distance. We scanned the same rebar at increasing distances, then repeated the test after briefly placing a permanent magnet against the surface to strengthen the signal.

<div class="table-responsive depth-study" markdown="1">

| Sensor distance | Contour IoU | Depth error |
| :-------------- | ----------: | ----------: |
| 1 cm            |        0.98 |      2.4 mm |
| 3 cm            |        0.95 |      2.6 mm |
| 5 cm            |        0.91 |      3.0 mm |
| 11 cm           |        0.56 |      8.2 mm |

</div>

These readings use the bar’s own magnetization. At 11 cm, **pre-magnetization raised IoU from 0.56 to 0.81**. Depth errors stayed below 5 mm across all tested distances with pre-magnetization. [Paper, §7.3.1]({{ page.paper | relative_url }}#page=9)

### Shapes outside the training set

We tested a disc spring, a pipe wrench jaw and a pair of garden shears. The reconstructed outlines scored 0.82, 0.85 and 0.82 IoU, respectively. Depth errors were below 5 mm for all three objects.

### Acquisition and processing time

At the default 10°/s, a full turn takes 36 seconds. Raising the speed to 60°/s shortened the turn to six seconds and reduced reconstruction accuracy. Once the measurements are available, a prediction takes **275 ms on an RTX 3090 GPU**. The sensor array draws less than 0.5 W and the motorized unit draws 6.24 W.

Overlapping fields from different objects and uneven surfaces that change the distance to the sensor remain challenges for reconstruction.

## Demo

Watch the [MagLens demonstration](https://www.youtube.com/watch?v=kVdnaYOYC8w) for handheld scanning and reconstruction examples. The video is also linked from the [Flux Lab project page](https://flux.chendy.tech/projects/maglens.html).

## Publication

[Jike Wang]({{ '/' | relative_url }}), Yasha Iravantchi, Mingke Wang, [Alanson Sample](https://midas.umich.edu/directory/alanson-sample/), [Kang Geun Shin](https://web.eecs.umich.edu/~kgshin/), Xinbing Wang, and [Dongyao Chen](https://chendy.tech/). 2026. **MagLens: Bringing Mobile, Fine-Grained Imaging to Ferrous Building Structures.** _Proceedings of the 2026 ACM/IEEE International Conference on Embedded Artificial Intelligence and Sensing Systems (SenSys '26)_, 347–361. DOI: [10.1145/3774906.3802749](https://doi.org/10.1145/3774906.3802749).
