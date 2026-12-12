---
og_image: /assets/social/dualstrike.jpg
og_image_alt: DualStrike, security of magnetic keyboard sensors
layout: research-project
short_title: DualStrike
venue: NDSS 2026
summary: A study of the security risks of magnetic sensing in Hall-effect keyboards.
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
tagline: Can a keyboard keep a keypress private?
intro: A Hall-effect keyboard reads the motion of a tiny magnet under each key. We studied what this means for the privacy and integrity of typing.
paper: /assets/pdf/DualStrike_NDSS26.pdf
project_site: https://sites.google.com/view/magkey-anonymous?usp=sharing
code: https://github.com/blankchenxm/DualStrike
doi: https://doi.org/10.14722/ndss.2026.230046
interactive: research-switch.liquid
facts:
  context: Lab evaluation
  setup: We evaluated six keyboard models and tested a hardware defense on two of them.
  results:
    - [6, Keyboard models]
    - ["99.54%", Best key recognition accuracy]
    - ["0%", Injection success with per-sensor shielding]
sections:
  - [overview, Overview]
  - [results, Findings]
  - [defense, Hardware defense]
  - [publication, Publication]
shielding:
  - [Full plate, plate, 100% of the material]
  - [Individual shields, local, About 10% of the material]
credits: The switch and shielding diagrams are schematic illustrations. The hardware photographs are from Chen et al. (NDSS 2026).
---

<h2 id="overview">What a magnetic switch measures</h2>

Press a key and the magnet in its stem moves closer to a sensor on the circuit board. The sensor measures the changing magnetic field, giving the keyboard a continuous reading of the key’s travel. The user can choose how far a key should move before it registers.

That same physical signal raises two security questions. Can someone infer which keys a person pressed? Can a keyboard report a keypress the user never made? We investigated both questions in **DualStrike**, a study of six commercially available Hall-effect keyboard models.

<h2 id="results">What we found</h2>

<div class="evidence-cohort">
  <div><strong>6 models</strong><span>Input integrity</span><p>All six reported an unintended keypress in laboratory tests.</p></div>
  <div><strong>2 models</strong><span>Key recognition</span><p>We measured recognition accuracy for individual keys.</p></div>
  <div><strong>2 prototypes</strong><span>Hardware defense</span><p>We compared two ways to shield the sensors.</p></div>
</div>

### Privacy of typed input

In our end-to-end evaluation, the system identified individual keystrokes with **99.41% and 99.54% accuracy** on keyboards 1 and 6, respectively. An error on just one key can change an entire word. These percentages describe individual keystrokes. [Recognition study]({{ page.paper | relative_url }}#page=10)

### Integrity of reported input

A keyboard could send a valid-looking event to the computer even when the user did not press the corresponding key. This puts the sensing hardware itself within the scope of an input security review.

<h2 id="defense">Protecting the individual sensors</h2>

We compared a plate covering the back of the keyboard with small shields behind individual Hall sensors. The two prototypes in this experiment were keyboards 4 and 6.

{% include dualstrike-defense.liquid %}

With the full plate, some unintended key events still reached the computer. With the individual shields, we observed none. The protection also reduced the external signal associated with real keypresses below the study’s detection threshold.

{% include research-figure.liquid
   image="/assets/research/dualstrike/shielding" ext=".jpg" width=1080 height=1621
   alt="A full shielding plate on the keyboard and individual shielding patches behind the Hall sensors"
   caption="A conventional shielding plate (top) and the per-sensor design (bottom). Figure 24 from our NDSS 2026 paper." %}

The zero rate applies to these two prototypes under the measured conditions. Different sensor packages and keyboard layouts would need their own validation.

## Publication

Xiaomeng Chen, Jike Wang, Zhenyu Chen, Qi Alfred Chen, Xinbing Wang, and Dongyao Chen. 2026. **DualStrike: Accurate, Real-time Eavesdropping and Injection of Keystrokes on Commodity Keyboards.** _Network and Distributed System Security Symposium (NDSS 2026)_. [10.14722/ndss.2026.230046](https://doi.org/10.14722/ndss.2026.230046).
