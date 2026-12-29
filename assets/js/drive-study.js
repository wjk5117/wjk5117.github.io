// The diagrams illustrate geometry and motion. All reported errors
// and arrow meanings come from the page's published experiment data.
(() => {
  "use strict";
  const zh = document.documentElement.lang === "zh-Hans";
  const motion = () => document.documentElement.classList.contains("field-playing");

  // Share controls between the robot, road reader and scanner.
  // Reduced motion allows stepping through each crossing without an animation.
  function playback(figure, panel, paint, { duration = 4800, steps = [], step = 5 } = {}) {
    const control = panel.querySelector("button");
    const slider = panel.querySelector("input");
    const label = control.querySelector("span");
    const original = label?.textContent || control.getAttribute("aria-label");
    let frame = null;
    function state() {
      let name = original;
      let icon = "ti-player-play-filled";
      const atEnd = slider.valueAsNumber === 100;
      if (frame !== null) {
        name = zh ? "暂停" : "Pause";
        icon = "ti-player-pause-filled";
      } else if (!motion()) {
        name = atEnd ? (zh ? "回到起点" : "Start over") : steps.length ? (zh ? "下一枚磁体" : "Next magnet") : zh ? "前进一步" : "Step forward";
        icon = atEnd ? "ti-refresh" : "ti-arrow-right";
      } else if (atEnd) {
        name = zh ? "重放" : "Replay";
        icon = "ti-refresh";
      } else if (slider.valueAsNumber > 0) {
        name = zh ? "继续" : "Resume";
      }
      if (label) label.textContent = name;
      control.setAttribute("aria-label", name);
      control.title = name;
      control.querySelector("i").className = "ti " + icon;
      figure.classList.toggle("is-driving", frame !== null);
    }
    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      state();
    }
    function draw(p) {
      slider.value = Math.round(p);
      slider.setAttribute("aria-valuetext", paint(p) || slider.value + "%");
    }
    function seek(p) {
      draw(p);
      stop();
    }
    function play(start = 0) {
      if (frame !== null) cancelAnimationFrame(frame);
      const t = performance.now();
      function tick(now) {
        const p = Math.min(100, start + (100 * Math.max(0, now - t)) / duration);
        draw(p);
        if (p >= 100) stop();
        else frame = requestAnimationFrame(tick);
      }
      tick(t);
      state();
    }
    control.addEventListener("click", () => {
      if (frame !== null) return stop();
      const pos = slider.valueAsNumber;
      if (motion()) return play(pos >= 100 ? 0 : pos);
      if (pos === 100) return seek(0);
      seek(steps.length ? steps.find((value) => value > pos) || 100 : Math.min(100, pos + step));
    });
    slider.addEventListener("input", () => seek(slider.valueAsNumber));
    slider.addEventListener("pointerdown", stop);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    document.addEventListener("field-motion-change", stop);
    document.addEventListener("plate-change", stop);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) stop();
      }).observe(figure);
    }
    panel.hidden = false;
    return { play, seek };
  }

  // Distances are in centimetres. Match the fraction of the two paths, not
  // their speeds. The same 16 cm array sweeps a rectangle or a circular sector.
  const scans = document.querySelector(".scan-pair");
  if (scans) {
    const controls = scans.nextElementSibling;
    const [linear, rotary] = scans.querySelectorAll("svg");
    const [stripArea, sectorArea] = scans.querySelectorAll("strong");
    const [distance, angle] = scans.querySelectorAll(".scan-position");
    const strip = linear.querySelector(".scan-strip");
    const sector = rotary.querySelector(".scan-sector");
    const full = sector.getAttribute("d");
    const bar = linear.querySelector(".scan-linear");
    const arm = rotary.querySelector(".scan-rotary");
    const readout = controls.querySelector("output");
    const player = playback(scans, controls, sweep, { step: 10 });
    function sweep(p) {
      const f = p / 100;
      const rad = 2 * Math.PI * f;
      const progress = Math.round(p);
      const endX = 96 * Math.sin(rad);
      const endY = -96 * Math.cos(rad);
      const arc = "M0 0V-96A96 96 0 " + (f > 0.5 ? 1 : 0) + " 1 " + endX + " " + endY + "Z";
      strip.setAttribute("width", 192 * f);
      sector.setAttribute("d", f === 1 ? full : f === 0 ? "M0 0" : arc);
      bar.setAttribute("transform", "translate(" + (36 + 192 * f) + " 70)");
      arm.setAttribute("transform", "rotate(" + (360 * f - 90) + ")");
      // Round only for display so the end of each stroke stays aligned with
      // its physical limit. The area ratio is π/2 at every nonzero fraction.
      const a = Math.round(16 * 32 * f);
      const b = Math.round(Math.PI * 16 * 16 * f);
      stripArea.textContent = a + " cm²";
      sectorArea.textContent = (f ? "≈ " : "") + b + " cm²";
      distance.textContent = Number((32 * f).toFixed(1)) + " cm";
      angle.textContent = Math.round(f * 360) + "°";
      readout.textContent = progress + "%";
      return zh
        ? progress + "%，直线扫描 " + a + " 平方厘米，旋转扫描约 " + b + " 平方厘米"
        : progress + "%, linear " + a + " square centimetres, rotary about " + b + " square centimetres";
    }
    let touched = false;
    controls.addEventListener("pointerdown", () => {
      touched = true;
    });
    controls.addEventListener("input", () => {
      touched = true;
    });
    controls.addEventListener("keydown", () => {
      touched = true;
    });
    for (const svg of [linear, rotary]) {
      let pointer = null;
      function drag(e) {
        if (e.pointerId !== pointer) return;
        const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        let f;
        if (svg === linear) f = (point.x - 36) / 192;
        else {
          const x = point.x - 132,
            y = point.y - 128;
          if (Math.hypot(x, y) < 16) return;
          f = (1 + Math.atan2(x, -y) / (2 * Math.PI)) % 1;
        }
        player.seek(Math.round(100 * Math.max(0, Math.min(1, f))));
      }
      svg.addEventListener("pointerdown", (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        touched = true;
        pointer = e.pointerId;
        svg.setPointerCapture(pointer);
        drag(e);
      });
      svg.addEventListener("pointermove", drag);
      svg.addEventListener("lostpointercapture", () => {
        pointer = null;
      });
    }
    player.seek(100);
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.intersectionRatio < 0.45) return;
          observer.disconnect();
          if (!touched && motion()) player.play();
        },
        { threshold: 0.45 }
      );
      observer.observe(scans);
    }
  }

  // The route models the geometry in Fig. 18A. The table is independent of
  // playback: numbers are measured means, not live model predictions.
  const bearing = document.querySelector(".bearing-study");
  if (bearing) {
    const choices = [...bearing.querySelectorAll("[data-angle]")];
    const course = bearing.querySelector(".bearing-course");
    const robot = bearing.querySelector(".bearing-robot");
    const move = bearing.querySelector(".bearing-move");
    const dots = [...bearing.querySelectorAll(".bearing-spots circle")];
    const points = [...bearing.querySelectorAll('use[href="#route-disc"]')].map((m, i) => {
      const x = Number(m.getAttribute("x")),
        y = Number(m.getAttribute("y"));
      dots[i].setAttribute("cx", x);
      dots[i].setAttribute("cy", y);
      return { x, y, mark: dots[i] };
    });
    const panel = bearing.querySelector(".bearing-scrub");
    const readout = panel.querySelector("output");
    let angle = 45;
    const player = playback(bearing, panel, draw);
    function draw(value) {
      const y = 137 - 4.6 * value;
      move.setAttribute("transform", "translate(0 " + y + ")");
      const rad = (angle * Math.PI) / 180;
      // Project each magnet onto the line of travel. Flash its own location
      // as the sensor bar passes and keep it visible through the deck.
      for (const p of points) {
        const distance = p.y * Math.cos(rad) - p.x * Math.sin(rad) - y;
        const strength = Math.min(1, Math.max(0, 1 - Math.abs(distance) / 19));
        const on = distance >= 0 && distance < 227;
        p.mark.setAttribute("r", 8 + strength * 9);
        p.mark.setAttribute("opacity", Math.max(on ? 0.82 : 0, strength));
        p.mark.setAttribute("fill-opacity", on ? 0.68 : 0.15);
      }
    }
    function steer(button, play) {
      angle = Number(button.dataset.angle);
      const mean = button.dataset.mean;
      document.getElementById("result-title").textContent = zh
        ? angle + "° 驶入，平均航向误差 " + mean + "°"
        : angle + "° approach · " + mean + "° mean heading error";
      choices.forEach((row) => row.setAttribute("aria-pressed", String(row === button)));
      const rad = (angle * Math.PI) / 180;
      const origin = bearing.querySelector(".bearing-origin");
      origin.setAttribute("transform", "translate(" + (270 + 36 * Math.sin(rad)) + " " + (229 - 60 * Math.cos(rad)) + ")");
      readout.textContent = angle + "°";
      for (const g of [course, robot]) g.setAttribute("transform", "rotate(" + angle + ")");
      if (play && motion()) player.play();
      else player.seek(15);
    }
    choices.forEach((button) => {
      button.disabled = false;
      button.addEventListener("click", (e) => steer(button, e.isTrusted));
    });
    steer(
      choices.find((button) => button.getAttribute("aria-pressed") === "true"),
      false
    );
  }

  const reader = document.querySelector(".road-reader");
  if (reader) {
    const vehicle = reader.querySelector(".road-car");
    const beam = vehicle.querySelector(".road-beam");
    const magnets = [...reader.querySelectorAll("[data-magnet]")];
    const marks = [...reader.querySelectorAll(".road-marker")];
    const crossings = [...reader.querySelectorAll(".road-crossed > g")];
    const slots = [...reader.querySelectorAll(".road-register b")];
    const presets = [...reader.querySelectorAll("[data-poles]")];
    const status = reader.querySelector(".road-answer");
    const standby = status.textContent;
    const player = playback(reader, reader.querySelector(".road-controls"), drive, { duration: 3700, steps: [24, 48, 100] });
    let poles;
    let count;
    let match;

    function drive(p) {
      const y = 341 - 2.55 * p;
      vehicle.setAttribute("transform", "translate(0 " + y + ")");
      let hits = 0;
      let glow = 0;
      for (let i = 0; i < marks.length; i++) {
        const distance = 286 - 62 * i - y;
        const strength = Math.max(0, 1 - Math.abs(distance) / 31);
        glow = Math.max(glow, strength);
        if (distance >= 0) hits++;
        crossings[i].setAttribute("opacity", strength);
      }
      beam.setAttribute("stroke", glow > 0.35 ? "#ffcc5c" : "#9cffff");
      if (hits !== count) {
        count = hits;
        slots.forEach((slot, i) => {
          slot.textContent = i < hits ? poles[i] : "·";
          slot.classList.toggle("filled", i < hits);
        });
        status.replaceChildren();
        const label = document.createElement("span");
        if (hits === 3 && match) {
          status.append(match.querySelector("svg").cloneNode(true));
          label.textContent = match.querySelector("span").textContent;
        } else if (hits === 3) {
          label.textContent = zh ? "实验中未使用" : "Not in trial";
        } else {
          label.textContent = hits === 0 ? standby : zh ? "已读 " + hits + " / 3" : "Read " + hits + " of 3";
        }
        status.append(label);
      }
      return Math.round(p) + "%" + (zh ? "，已读 " : " — read ") + hits + "/3";
    }

    function preset(code, run = false) {
      poles = code;
      count = -1;
      match = presets.find((button) => button.dataset.poles === poles);
      presets.forEach((button) => button.setAttribute("aria-pressed", String(button === match)));
      magnets.forEach((button, i) => {
        const pole = poles[i];
        button.querySelector("b").textContent = pole;
        button.dataset.pole = pole;
        button.setAttribute(
          "aria-label",
          zh
            ? "第 " + (i + 1) + " 枚，" + pole + " 极朝前，点击翻转"
            : "Magnet " + (i + 1) + ", " + (pole === "S" ? "south" : "north") + " pole forward. Flip magnet"
        );
        marks[i].querySelector("text").textContent = pole;
      });
      if (run && motion()) player.play();
      else player.seek(0);
    }
    function flip(index) {
      const code = [...poles];
      code[index] = code[index] === "S" ? "N" : "S";
      preset(code.join(""));
    }
    magnets.forEach((button, i) => {
      button.addEventListener("click", () => flip(i));
      marks[i].addEventListener("click", () => flip(i));
    });
    presets.forEach((button) => {
      button.disabled = false;
      button.addEventListener("click", () => preset(button.dataset.poles, true));
    });
    reader.querySelector(".road-flip").hidden = false;
    preset(presets.find((row) => row.getAttribute("aria-pressed") === "true").dataset.poles);
    // Follow the arrow selected in the camera comparison when entering here.
    document.querySelector('.study-questions a[href="#decoder"]')?.addEventListener("click", () => {
      const trial = document.querySelector(".snow-trial:not([hidden])");
      if (trial) preset(presets[Number(trial.dataset.arrow)].dataset.poles);
    });
  }
})();
