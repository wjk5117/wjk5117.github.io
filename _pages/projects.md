---
og_image: /assets/social/projects.jpg
og_image_alt: Research projects by Jike Wang on magnetic sensing for roads, robots and buildings
layout: default
title: Projects
permalink: /projects/
description: Research on magnetic sensing for infrastructure, mobile systems, and robotics.
nav: true
nav_order: 3
trajectory:
  - [metro, Reading a road marking]
  - [polaris, Locating a robot]
  - [maglens, Imaging hidden steel]
---

<div class="projects research-index">
  <header>
    <h1>Projects</h1>
    <p>We first used magnetic markers to guide vehicles and robots. In our work on concrete inspection, the steel itself provides the signal.</p>
    <div class="project-actions">
      <a class="open-demos" href="{{ '/projects/observatory/' | relative_url }}"><i class="ti ti-hand-click" aria-hidden="true"></i> Interactive tour</a>
      {% include field-toggle.liquid %}
    </div>
  </header>
  {% assign projects = site.projects | sort: 'importance' %}
  {% include research-trajectory.liquid %}
  <div class="work-grid" id="project-gallery">
    {% for project in projects %}
      <article class="work-story" id="project-{{ project.cover_scene }}">
        <a class="card work-entry" href="{{ project.url | relative_url }}">
          <div class="work-cover">
            {% if forloop.index > 2 %}
              {% include project-cover.liquid project=project lazy=true %}
            {% else %}
              {% include project-cover.liquid project=project %}
            {% endif %}
          </div>
          <div class="work-name">
            <h2>{{ project.short_title | default: project.title }}</h2>
            <span class="work-venue">{{ project.venue }}</span>
            <i class="ti ti-arrow-up-right" aria-hidden="true"></i>
          </div>
          <p>{{ project.summary | default: project.description }}</p>
        </a>
        {% include experiment-link.liquid project=project %}
      </article>
    {% endfor %}
  </div>
  <div class="figure-directory">
    <a href="{{ '/projects/experiments/' | relative_url }}"><i class="ti ti-layout-grid" aria-hidden="true"></i> Index of interactive figures <i class="ti ti-arrow-right" aria-hidden="true"></i></a>
  </div>
</div>
