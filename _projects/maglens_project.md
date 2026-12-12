---
layout: research-project
tagline: Imaging steel through concrete
intro: Nine magnetic sensors on a rotating arm reveal the shape and depth of steel beneath the surface.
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
  setup: A 60 × 60 cm test wall with three rebars under 3 cm of concrete.
  results:
    - [0.94, Contour IoU]
    - ["< 3.5 mm", Depth error]
    - ["12 min", Total inspection time]
sections:
  - [overview, Overview]
  - [hardware, Hardware]
  - [method, Imaging method]
  - [results, Results]
  - [demo, Demo]
  - [publication, Publication]
short_title: MagLens
venue: SenSys 2026
summary: A handheld scanner maps the shape and depth of steel hidden in concrete.
cover_art: /assets/research/covers/maglens.svg
title: MagLens — Mobile Magnetic Imaging
description: A portable magnetic imaging system that reveals the contours and depth of hidden ferrous structures, from steel rebars to iron pipes.
img: assets/img/maglens/overview.png
importance: 0
category: work
related_publications: false
---

## Seeing what lies beneath the surface

{:#overview}

A rebar locator can tell an inspector where to find steel. Can a handheld device also show where a bar bends, how deep it lies, or where it has thinned?

MagLens measures the weak magnetic fields that iron and steel retain. A rotating array samples those fields through concrete. A model trained on real and simulated measurements then reconstructs an outline and estimates the distance to the object.

{% include research-figure.liquid
   image="/assets/research/maglens/overview" ext=".jpg" width=1000 height=909
   alt="Handheld MagLens scanner and reconstructed contours of a metal stud, iron pipe, corroded rebar, and bent rebar"
   caption="MagLens combines a handheld scanner with geometric reconstruction and structural condition assessment. Figure 1 from our SenSys 2026 paper." %}

## Inside the scanner

{:#hardware}

The system combines a rotating sensor array with a model that interprets its measurements.

1. **Synthetic aperture of magnetic sensors.** A compact linear array rotates to collect spatially dense magnetic measurements over a circular region. An optional pre-magnetization step strengthens weak target signals at longer distances.
2. **Physics-informed imaging.** A neural network trained primarily on simulated magnetic fields jointly predicts an object's contour and its distance from the sensor. Multiple local scans can be aligned to reconstruct a larger wall area.

The prototype uses **nine RM3100 magneto-inductive sensors** on a **21.4 × 1.8 cm** sensing board. A motorized fixture provides repeatable rotational sampling, while Bluetooth Low Energy streams sensor readings to a host computer. The complete portable assembly weighs **922.4 g**.

{% include research-figure.liquid
   image="/assets/research/maglens/hardware" ext=".jpg" width=1080 height=599
   alt="Nine-sensor RM3100 board, stepper motor and fixture components, and assembled MagLens scanning platform"
   caption="The sensor array, modular rotation mechanism, and assembled platform. Figure 6 from the paper." %}

## From field measurements to an image

{:#method}

### 1. Capture a dense magnetic field with a compact array

Rotating the sensor array creates a **virtual sensing aperture** without building a dense two-dimensional sensor grid. With a 16 cm scan radius, the prototype covers approximately **804 cm² per rotation**. MagLens interpolates the measurements into a regular field map and compensates for the changing orientation of the sensor axes during rotation.

The system measures **static remanent magnetic fields**. Its synthetic aperture comes from spatial sampling rather than the phase-coherent reconstruction used in synthetic-aperture radar. When the target signal is too weak, briefly placing a passive magnet against the surface before scanning can improve the subsequent reconstruction.

### 2. Generate training data from object geometry

Collecting magnetic scans for every shape, depth, and material is expensive. MagLens instead represents a ferrous object as a **voxelized collection of magnetized segments** and synthesizes the resulting magnetic fields. The dataset varies geometry, sensor–object distance, magnetization strength and direction, object placement, and multi-object layouts.

The training dataset contains **26,568 synthetic samples and 720 real samples**. The real measurements account for **2.6% of the dataset** and support adaptation from simulation to physical objects. Varying magnetization while retaining the same geometry helps the model separate structural information from changes in magnetic state.

### 3. Jointly reconstruct contour and depth

The imaging model takes a **256 × 256 × 3 magnetic field map** as input. A U-shaped CNN encoder–decoder with a **Swin Transformer bottleneck** predicts two outputs: a contour mask and a scalar sensor–object distance. Distance-aware scaling converts the predicted mask back to the object's spatial footprint.

{% include research-figure.liquid
   image="/assets/research/maglens/pipeline" ext=".png" width=1080 height=828
   alt="Three-axis magnetic maps enter a CNN encoder, Swin Transformer bottleneck, and decoder to predict a contour mask and cover depth"
   caption="Joint contour reconstruction and depth estimation from three-axis magnetic measurements. Figure 13 from the paper." %}

## What the experiments show

{:#results}

We evaluate MagLens on straight, bent, and intersecting rebars; metal studs and iron pipes; previously unseen ferrous geometries; accelerated corrosion; and wall inspection. The results below retain the conditions of their respective experiments.

<div class="table-responsive" markdown="1">

| Evaluation                         | Result                                                                               | Conditions                                                                                                |
| :--------------------------------- | :----------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| Rebar imaging at typical distances | Contour IoU of **0.98, 0.95, and 0.91**; depth errors of **0.24, 0.26, and 0.30 cm** | Sensor–object distances of **1, 3, and 5 cm**, respectively, without external pre-magnetization           |
| Extended sensing distance          | Contour IoU of **0.81** at **11 cm**                                                 | With pre-magnetization; depth errors remained below **0.5 cm** across the tested pre-magnetized distances |
| Corrosion assessment               | Maximum diameter estimation error of **1 mm**                                        | Cross sections measured during an accelerated rebar-corrosion experiment                                  |
| Wall reconstruction                | Contour IoU of **0.94** and depth error below **0.35 cm**                            | A **60 × 60 cm** concrete wall testbed with three rebars at **3 cm** cover depth                          |
| Unseen geometries                  | Contour IoU of **0.82–0.85** and depth errors below **0.5 cm**                       | A disc spring, pipe-wrench hook jaw, and garden shears absent from training                               |

</div>

_IoU (intersection over union) measures the overlap between predicted and ground-truth contours. Higher is better. These measurements are reported in Sections 7.3–7.9 of the paper._

### Revealing corrosion through geometric change

MagLens captures local narrowing and contour deformation as a rebar corrodes. We compare reconstructed cross sections with caliper measurements at several stages of an accelerated corrosion experiment. The reconstructed changes track the material loss, providing a geometric basis for condition assessment.

{% include research-figure.liquid
   image="/assets/research/maglens/corrosion" ext=".jpg" width=1080 height=597
   alt="Accelerated corrosion experiment and rebar photographs paired with reconstructed contours at 0, 18, 36, 54, and 72 hours"
   caption="Measured and reconstructed rebar cross sections throughout the corrosion experiment. Figure 21 from the paper." %}

### From local scans to a wall-scale image

For the wall testbed, the operator marks overlapping scan centers, performs a rotation at each center, and aligns the resulting local reconstructions using their known spatial offsets. The stitched image recovers all three embedded rebars and their layout. The full inspection takes **12 minutes**, including **four minutes for marking and eight minutes for nine scans** in this setup.

We also inspect two real building walls and compare the estimated rebar dimensions and depths with a commercial rebar locator. These real-wall measurements use the locator as a reference, rather than destructive ground-truth verification.

{% include research-figure.liquid
   image="/assets/research/maglens/wall" ext=".jpg" width=1080 height=498
   alt="Concrete wall testbed, overlapping scan plan, handheld scanning, and stitched reconstruction showing three embedded rebars"
   caption="From a planned sequence of local scans to a stitched image of concealed reinforcement. Figure 26 from the paper." %}

### Runtime and practical considerations

The sensor array consumes **less than 0.5 W**, while the motorized scanning unit consumes **6.24 W**. Neural inference takes approximately **275 ms on an RTX 3090 GPU**. This measures prediction time after acquisition. At a tested rotation speed of 60°/s, a full rotation takes six seconds, with some reduction in reconstruction accuracy relative to slower scans.

Sensing range depends on signal strength and magnetization. Mixed ferrous objects can produce overlapping magnetic fields, while uneven surfaces introduce varying stand-off distances. The paper discusses extending the synthetic training set to cover these conditions more broadly.

## Demo

Watch the [MagLens demonstration](https://www.youtube.com/watch?v=kVdnaYOYC8w) for handheld scanning and reconstruction examples. The video is also linked from the [Flux Lab project page](https://flux.chendy.tech/projects/maglens.html).

## Publication

Jike Wang, Yasha Iravantchi, Mingke Wang, Alanson Sample, Kang Geun Shin, Xinbing Wang, and Dongyao Chen. 2026. **MagLens: Bringing Mobile, Fine-Grained Imaging to Ferrous Building Structures.** _Proceedings of the 2026 ACM/IEEE International Conference on Embedded Artificial Intelligence and Sensing Systems (SenSys '26)_, 347–361. DOI: [10.1145/3774906.3802749](https://doi.org/10.1145/3774906.3802749).

<details class="mt-2" id="cite">
  <summary><strong>Cite this paper (BibTeX)</strong></summary>
  <div class="mt-2">
    <pre id="maglens-bibtex" style="white-space: pre-wrap; overflow-wrap: anywhere; padding: 12px; border: 1px solid var(--global-divider-color); border-radius: 8px; font-size: 0.9rem;">
@inproceedings{wang2026maglens,
  author = {Wang, Jike and Iravantchi, Yasha and Wang, Mingke and Sample, Alanson and Shin, Kang Geun and Wang, Xinbing and Chen, Dongyao},
  title = {MagLens: Bringing Mobile, Fine-Grained Imaging to Ferrous Building Structures},
  booktitle = {Proceedings of the 2026 ACM/IEEE International Conference on Embedded Artificial Intelligence and Sensing Systems},
  year = {2026},
  publisher = {Association for Computing Machinery},
  address = {New York, NY, USA},
  pages = {347--361},
  numpages = {15},
  isbn = {9798400723094},
  doi = {10.1145/3774906.3802749},
  url = {https://doi.org/10.1145/3774906.3802749},
  series = {SenSys '26}
}
    </pre>
    <button type="button" class="btn btn-sm btn-outline-primary" id="copy-maglens-bibtex">Copy BibTeX</button>
    <span id="maglens-copy-status" class="ml-2" role="status" aria-live="polite"></span>
  </div>
</details>

<script>
  document.getElementById('copy-maglens-bibtex').addEventListener('click', async function () {
    const status = document.getElementById('maglens-copy-status');
    try {
      await navigator.clipboard.writeText(document.getElementById('maglens-bibtex').textContent.trim());
      status.textContent = 'Copied!';
    } catch (error) {
      status.textContent = 'Please select and copy the citation above.';
    }
  });
</script>

Figures adapted from Wang et al. (SenSys 2026), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The comparison above uses cropped panels from Figure 26.
