---
layout: default
title: Projects
permalink: /projects/
description: Research on magnetic sensing for infrastructure, mobile systems, and robotics.
nav: true
nav_order: 3
---

<div class="projects research-index">
  <header>
    <h1>Projects</h1>
    <p>How can we sense what cameras miss? These projects explore what magnetic fields reveal about the world around us.</p>
  </header>
  <div class="work-grid">
    {% assign projects = site.projects | sort: 'importance' %}
    {% for project in projects %}
      <a class="card work-entry" href="{{ project.url | relative_url }}">
        <div class="work-cover">
          <img src="{{ project.cover_art | default: project.img | relative_url }}" alt="" width="800" height="360" {% if forloop.index > 2 %}loading="lazy"{% endif %}>
        </div>
        <div class="work-name">
          <h2>{{ project.short_title | default: project.title }}</h2>
          <span class="work-venue">{{ project.venue }}</span>
          <i class="ti ti-arrow-up-right" aria-hidden="true"></i>
        </div>
        <p>{{ project.summary | default: project.description }}</p>
      </a>
    {% endfor %}
  </div>
</div>
