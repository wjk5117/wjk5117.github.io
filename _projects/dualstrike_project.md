---
og_image: /assets/social/dualstrike.jpg
og_image_alt: DualStrike, security of magnetic keyboard sensors
layout: research-project
short_title: DualStrike
venue: NDSS 2026
summary: An electromagnet beneath a Hall-effect keyboard can trigger a keystroke without moving the key.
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
featured_section: findings
intro: An electromagnet beneath a Hall-effect keyboard can send a K to the computer without moving the key.
paper: /assets/pdf/DualStrike_NDSS26.pdf
project_site: https://sites.google.com/view/magkey-anonymous?usp=sharing
code: https://github.com/blankchenxm/DualStrike
doi: https://doi.org/10.14722/ndss.2026.230046
interactive: research-switch.liquid
facts:
  context: Lab evaluation
  setup: Keystroke injection and eavesdropping
  results:
    - [6, Keyboard models, results]
    - [">98.9%", Keystroke injection accuracy, integrity-of-reported-input]
    - ["99.54%", Best key recognition accuracy, privacy-of-typed-input]
sections:
  - [overview, Overview]
  - [findings, Findings]
  - [defense, Hardware defense]
  - [publication, Publication]
keyboard_tests:
  - label: Injection
    page: 10
    models: [1, 2, 3, 4, 5, 6]
    count: 6 models
    metric: ">98.9%"
    finding: All six keyboards registered input without a press. Injection accuracy exceeded 98.9% on each model.
  - label: Eavesdropping
    page: 10
    models: [1, 6]
    accuracy: ["99.41%", "99.54%"]
    count: Best of two
    metric: "99.54%"
    finding: We recognized 99.54% of individual keystrokes on keyboard 6 and 99.41% on keyboard 1.
  - label: Shielding
    page: 13
    models: [4, 6]
    count: 2 prototypes
    metric: "0%"
    finding: On keyboards 4 and 6, individual shields stopped all unintended keystrokes in this test.
shielding:
  - [Full plate, plate, 100% of the material, 100]
  - [Individual shields, local, About 10% of the material, 10]
credits: The keystroke animation and the switch and shielding diagrams are illustrations. Hardware photographs are from Chen et al. (NDSS 2026).
---

<h2 id="overview">What a magnetic switch measures</h2>

A Hall sensor tracks the magnet in the key stem. The user can choose how far the key travels before it registers.

An external field can change the sensor reading while the key stays still. The reverse is also a risk. When someone types, changes in the magnetic field can reveal which key they pressed.

<h2 id="findings">What we found</h2>

<h3 id="integrity-of-reported-input">A keystroke without a press</h3>

An electromagnet beneath the keyboard triggered a keystroke that looked just like a real one to the computer. Injection accuracy exceeded 98.9% across the six models.

<h3 id="privacy-of-typed-input">What a real keypress reveals</h3>

We identified **99.41%** of individual keystrokes on keyboard 1 and **99.54%** on keyboard 6. Recognizing a whole word is harder. One wrong letter can change its meaning. [Recognition study]({{ page.paper | relative_url }}#page=10)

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
