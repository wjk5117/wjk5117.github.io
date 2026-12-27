---
layout: default
permalink: /projects/experiments/
title: Interactive figure index
description: Browse interactive figures from MagLens, DualStrike, Polaris and METRO. Each preview links directly to the corresponding figure on the project page.
og_image: /assets/social/experiments.jpg
og_image_alt: Four interactive figures from MagLens, DualStrike, Polaris and METRO
---

<div class="demo-index">
  <header>
    <a class="demo-back" href="{{ '/projects/' | relative_url }}"><i class="ti ti-arrow-left" aria-hidden="true"></i> All projects</a>
    <h1>Interactive figure index</h1>
    <p class="static-note" hidden>Static view. Enable JavaScript to try the interactive figures.</p>
    <p class="demo-hint" hidden>Swipe or use the arrow keys to preview a figure. Select it to open the experiment on the project page.</p>
  </header>
  {% assign projects = site.projects | where: 'category', 'work' | sort: 'importance' %}
  {% for project in projects %}
    {% assign examples = site.data.quick_demos[project.cover_scene] %}
    {% if examples %}
      <section class="demo-set" aria-labelledby="demo-{{ project.cover_scene }}">
        <h2 id="demo-{{ project.cover_scene }}">
          <a href="{{ project.url | relative_url }}">{{ project.short_title }} <span>{{ project.venue }}</span> <i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>
        </h2>
        <div class="demo-tiles">
          {% for item in examples %}
            {% assign path = '/assets/research/previews/' | append: project.cover_scene | append: '-' | append: item[0] %}
            {% assign thumb = path | append: '.webp' %}
            {% assign strip = path | append: '-steps.webp' %}
            <a class="demo-tile" href="{{ project.url | relative_url }}#{{ item[0] }}" data-frames="{{ strip | relative_url | bust_file_cache }}">
              <div class="demo-preview" aria-hidden="true">
                <img src="{{ thumb | relative_url | bust_file_cache }}" width="768" height="432" alt="" decoding="async" {% unless forloop.parentloop.first %}loading="lazy"{% endunless %}>
                <div class="demo-meter"></div>
              </div>
              <span>{{ item[1] }}<i class="ti ti-arrow-up-right" aria-hidden="true"></i></span>
            </a>
          {% endfor %}
        </div>
      </section>
    {% endif %}
  {% endfor %}
  <script defer src="{{ '/assets/js/experiment-gallery.js' | relative_url | bust_file_cache }}"></script>
</div>
