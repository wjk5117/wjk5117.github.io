---
layout: default
permalink: /projects/observatory/
observatory: true
title: Magnetic Observatory
description: Scan concrete for steel, compare magnetic keyboard shields, guide a robot and read a snow-covered road marking in four interactive scenes.
og_image: /assets/social/observatory.jpg
og_image_alt: Magnetic field lines streaming between the poles of a bar magnet in Jike Wang’s Magnetic Observatory
---

{% assign media = '/assets/research/observatory/' %}
{% assign projects = site.projects | sort: 'importance' | where_exp: 'project', 'site.data.observatory[project.cover_scene]' %}

<header id="field" class="observatory-intro">
  <div class="observatory-tools">
    <span class="observatory-name">
      <svg viewBox="0 0 36 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4">
        <g transform="rotate(-24 18 14)"><ellipse cx="18" cy="14" rx="16" ry="6"/><ellipse cx="18" cy="14" rx="10" ry="12"/><circle cx="18" cy="14" r="2" fill="currentColor"/></g>
      </svg>Magnetic Observatory
    </span>
    <div>
      <button type="button" class="observatory-reverse" aria-label="Reverse poles" aria-pressed="false" title="Reverse poles" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-4-4m4 12H4l4 4"/></svg>
        <span>Reverse poles</span>
      </button>
      {% include field-toggle.liquid %}
    </div>
  </div>
  <div class="observatory-sky">
    <canvas class="observatory-field" width="1200" height="500" role="img" aria-label="Magnetic field of a bar magnet. Move the pointer or use the arrow keys to steer. Home returns to the center."></canvas>
    <span class="field-invite">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3l6 17 2.6-6.1L19 20l1-1-6.1-6.4L20 10z"/></svg>
      Move the magnet
    </span>
    <a href="#{{ projects.first.cover_scene }}" class="field-start">Start the tour
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-6-6 6 6 6-6"/></svg>
    </a>
  </div>
  <div class="observatory-title">
    <h1>Making the Invisible <em>Observable.</em></h1>
    <p>Magnetic Sensing for Mobile Intelligence and Robotics.</p>
  </div>
</header>
<nav class="observatory-track" aria-label="Choose an experiment">
  <div>
    {% for project in projects %}
      {% assign id = project.cover_scene %}
      {% assign scene = site.data.observatory[id] %}
      <a href="#{{ id }}">
        <span class="stage-index" aria-hidden="true">0{{ forloop.index }}</span>
        <span>
          <span class="track-action">{{ scene.action }}</span>
          <span class="track-short">{{ scene.task }}</span>
          <small>{{ project.short_title }}</small>
        </span>
      </a>
    {% endfor %}
  </div>
</nav>
<div class="observatory-journey">
  {% for project in projects %}
    {% assign id = project.cover_scene %}
    {% assign scene = site.data.observatory[id] %}
    {% assign poster = media | append: id | append: '-still.webp' %}
    <section id="{{ id }}" class="observatory-scene" tabindex="-1" aria-labelledby="{{ id }}-heading">
      <div class="stage-intro">
        <a class="stage-venue" href="{{ project.url | relative_url }}" title="Open project">
          {{ project.short_title }} · {{ project.venue }}
          <i class="ti ti-arrow-up-right" aria-hidden="true"></i>
        </a>
        <h2 id="{{ id }}-heading">{{ scene.question }}</h2>
        <p>{{ scene.text }}</p>
      </div>
      <figure class="stage" aria-labelledby="{{ id }}-heading">
        <div class="stage-screen">
          <img class="stage-still" width="960" height="600" src="{{ poster | relative_url | bust_file_cache }}" alt="{{ scene.alt }}" loading="lazy">
          {% for layer in scene.layers %}
            {% assign sprite = media | append: layer | append: '.webp' %}
            <img hidden class="stage-layer" data-image="{{ layer }}" data-src="{{ sprite | relative_url | bust_file_cache }}" alt="">
          {% endfor %}
          <canvas class="stage-view" role="img" aria-label="{{ scene.alt }}" width="1120" height="700" hidden></canvas>
          <div class="stage-hud" hidden>
            <span class="stage-signal" aria-hidden="true"></span>
            <output aria-live="polite" aria-atomic="true"></output>
            {% if id == 'polaris' %}<span class="stage-offset" aria-hidden="true" hidden></span>{% endif %}
          </div>
          <button class="stage-reset" type="button" aria-label="Reset this scene" title="Reset this scene" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4 10a8 8 0 1 1 1.2 6"/></svg>
          </button>
        </div>
        <div class="stage-controls" hidden>
          <button type="button" class="stage-play">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l13-8z"/></svg>
            <span>{{ scene.start }}</span>
          </button>
          <input type="range" min="0" max="{% if id == 'maglens' %}8{% else %}1000{% endif %}" value="0" step="1" aria-label="{{ scene.slider }}">
          {% case id %}
            {% when 'metro' %}
              <div class="stage-choice" role="group" aria-label="Road tag">
                {% for arrow in project.arrows %}
                  <button type="button" aria-pressed="{% if forloop.first %}true{% else %}false{% endif %}" data-poles="{{ arrow.poles }}">
                    <span hidden>{{ arrow.name }}</span>{% cycle 'Tag A', 'Tag B', 'Tag C' %}
                  </button>
                {% endfor %}
              </div>
            {% when 'polaris' %}
              <label class="stage-approach">Approach
                <select aria-label="Approach angle">
                  {% for trial in site.data.polaris_headings %}
                    <option value="{{ trial.angle }}" data-error="{{ trial.degrees }}">{{ trial.angle }}°</option>
                  {% endfor %}
                </select>
              </label>
            {% when 'maglens' %}
              <button type="button" class="stage-scan-next">Next spot</button>
            {% when 'dualstrike' %}
              <div class="stage-choice" role="group" aria-label="Shield design">
                {% for design in project.shielding %}
                  <button type="button" aria-pressed="{% if forloop.first %}true{% else %}false{% endif %}" data-layer="{{ design[1] }}" data-material="{{ design[3] }}">
                    {% if design[1] == 'plate' %}Full plate{% else %}Per key{% endif %}
                  </button>
                {% endfor %}
              </div>
          {% endcase %}
        </div>
        <figcaption>
          <span class="stage-hint" hidden>{{ scene.hint }}</span>
          <span class="stage-loading">Static view. Enable JavaScript to try the interactive figures.</span>
          <button type="button" class="stage-retry" hidden>Try loading again</button>
        </figcaption>
      </figure>
      <div class="stage-details">
        <details class="stage-evidence" open>
          <summary>
            <span>Results and sources</span>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </summary>
          <div class="stage-finding">
            {% if id == 'polaris' %}<strong class="stage-error">{{ site.data.polaris_headings.first.degrees }}°</strong>{% endif %}
            <span>{{ scene.result }}</span>
            <a class="stage-source{% if id == 'maglens' %} stage-result{% endif %}" href="{{ project.url | relative_url }}#{{ scene.reference }}">{{ scene.source }} <i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>
          </div>
          <div class="stage-resources">
            <a href="{{ project.paper | relative_url }}" target="_blank" rel="noopener">Paper (PDF)</a>
            {% if project.demo %}
              <a href="{{ project.demo }}" target="_blank" rel="noopener">Demo video</a>
            {% elsif id == 'dualstrike' %}
              <a href="{{ '/assets/research/covers/dualstrike.mp4' | relative_url | bust_file_cache }}" class="stage-film" data-project="{{ project.short_title }}">Animation</a>
            {% elsif id == 'metro' %}
              <a href="{{ '/assets/research/observatory/metro.mp4' | relative_url | bust_file_cache }}" class="stage-film" data-project="{{ project.short_title }}">Animation</a>
            {% endif %}
            {% if project.code %}<a href="{{ project.code }}" target="_blank" rel="noopener">Code</a>{% endif %}
          </div>
        </details>
        {% assign following = projects[forloop.index] %}
        {% if following %}
          <a class="stage-next" href="#{{ following.cover_scene }}">
            <small>Next</small> <span>{{ site.data.observatory[following.cover_scene].action }}</span> <i class="ti ti-arrow-right" aria-hidden="true"></i>
          </a>
        {% else %}
          <a class="stage-next" href="#field"><span>Back to the magnet</span> <i class="ti ti-arrow-up" aria-hidden="true"></i></a>
        {% endif %}
      </div>
    </section>
  {% endfor %}
  <div class="observatory-exit">
    <a href="{{ '/projects/' | relative_url }}"><i class="ti ti-arrow-left" aria-hidden="true"></i> All projects</a>
    <a href="{{ '/projects/experiments/' | relative_url }}">Index of interactive figures <i class="ti ti-arrow-right" aria-hidden="true"></i></a>
  </div>
</div>
{% assign maglens = site.projects | where: 'cover_scene', 'maglens' | first %}
<dialog class="observatory-compare" aria-labelledby="comparison-name">
  <div><span id="comparison-name">MagLens · Fig. 26c–d</span><button type="button" aria-label="Close comparison">×</button></div>
  <div class="lab-pair">
    <figure>
      <img src="{{ maglens.comparison.photo | relative_url }}" width="1140" height="952" loading="lazy" alt="{{ maglens.comparison.photo_alt }}">
      <figcaption>Scanning the test wall</figcaption>
    </figure>
    <figure>
      <img src="{{ maglens.comparison.result | relative_url }}" width="820" height="804" loading="lazy" alt="{{ maglens.comparison.result_alt }}">
      <figcaption>Magnetic image from nine scans</figcaption>
    </figure>
  </div>
  <div class="lab-source"><span>Wang et al. · SenSys 2026 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></span><a href="{{ maglens.url | relative_url }}#wall">Wall experiment <i class="ti ti-arrow-right" aria-hidden="true"></i></a></div>
</dialog>
<dialog class="observatory-film" aria-labelledby="film-name">
  <div><span id="film-name"></span><button type="button" aria-label="Close video">×</button></div>
  <video controls playsinline muted preload="none" aria-labelledby="film-name"></video>
</dialog>
