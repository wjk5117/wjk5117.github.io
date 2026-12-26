---
og_image: /assets/social/dualstrike.jpg
og_image_alt: DualStrike, security of magnetic keyboard sensors
layout: research-project
short_title: DualStrike
venue: NDSS 2026
summary: Can a keyboard register a press when the key never moves? We tested six Hall-effect keyboards.
cover_scene: dualstrike
demo_alt: An electromagnet below the keyboard activates the K key while the keycap stays still.
cover_art: /assets/research/covers/dualstrike.svg
title: DualStrike — Magnetic Eavesdropping & Injection on Hall-effect Keyboards
description: DualStrike demonstrates non-invasive keystroke eavesdropping and per-key injection attacks on commodity Hall-effect keyboards.
img: assets/img/dualstrike/illustration_dualstrike.png
importance: 1
category: work
related_publications: false
paper_key: chen2026dualstrike
more_label: Hardware photos and limitations
featured_section: defense
intro: Can a magnetic keyboard register a keypress when nobody touches the key?
paper: /assets/pdf/DualStrike_NDSS26.pdf
project_site: https://sites.google.com/view/magkey-anonymous?usp=sharing
code: https://github.com/blankchenxm/DualStrike
doi: https://doi.org/10.14722/ndss.2026.230046
interactive: research-switch.liquid
facts:
  context: Lab evaluation
  setup: Shielding tested on 2 prototypes
  results:
    - [6, Keyboard models, results]
    - ["99.54%", Best key recognition accuracy, privacy-of-typed-input]
    - ["0%", Injection success with per-sensor shielding, defense]
sections:
  - [overview, Overview]
  - [results, Findings]
  - [defense, Hardware defense]
  - [publication, Publication]
keyboard_tests:
  - label: Unintended input
    models: [1, 2, 3, 4, 5, 6]
    count: 6 models
    finding: All six reported an unintended keypress in laboratory tests.
  - label: Key recognition
    models: [1, 6]
    count: 2 models
    finding: Keyboards 1 and 6 were used to measure how often we could identify the key pressed.
  - label: Shielding
    models: [4, 6]
    count: 2 prototypes
    finding: We compared two shielding designs on keyboards 4 and 6.
shielding:
  - [Full plate, plate, 100% of the material, 100]
  - [Individual shields, local, About 10% of the material, 10]
credits: The switch and shielding diagrams are schematic illustrations. The hardware photographs are from Chen et al. (NDSS 2026).
---

<h2 id="overview">What a magnetic switch measures</h2>

A Hall sensor tracks the magnet in the key stem. The user can choose how far the key travels before it registers.

We tested six Hall-effect keyboard models. Could the magnetic field reveal which key was pressed, or cause the keyboard to report a keypress that never happened?

<h2 id="results">What we found</h2>

{% include dualstrike-sample.liquid %}

### Privacy of typed input

We identified **99.41%** of individual keystrokes on keyboard 1 and **99.54%** on keyboard 6. Recognizing a whole word is harder. One wrong letter can change its meaning. [Recognition study]({{ page.paper | relative_url }}#page=10)

### Integrity of reported input

When a keyboard reported a key nobody had pressed, the computer received what looked like an ordinary keystroke. Checking the event alone would miss the problem. A security review also needs to test how the sensor responds to interference.

<h2 id="defense">Protecting the individual sensors</h2>

On keyboards 4 and 6, we compared a full shielding plate with small shields behind each sensor.

{% include dualstrike-defense.liquid %}

With the full plate, some unintended key events still reached the computer. With the individual shields, we observed none. The protection also reduced the external signal associated with real keypresses below the study’s detection threshold.

{% include research-figure.liquid
   image="/assets/research/dualstrike/shielding" ext=".jpg" width=1080 height=1621
   alt="A full shielding plate on the keyboard and individual shielding patches behind the Hall sensors"
   caption="A conventional shielding plate (top) and the per-sensor design (bottom). Figure 24 from our NDSS 2026 paper." %}

The zero rate applies to these two prototypes under the measured conditions. Different sensor packages and keyboard layouts would need their own validation.

## Publication

Xiaomeng Chen, Jike Wang, Zhenyu Chen, Qi Alfred Chen, Xinbing Wang, and Dongyao Chen. 2026. **DualStrike: Accurate, Real-time Eavesdropping and Injection of Keystrokes on Commodity Keyboards.** _Network and Distributed System Security Symposium (NDSS 2026)_. [10.14722/ndss.2026.230046](https://doi.org/10.14722/ndss.2026.230046).
