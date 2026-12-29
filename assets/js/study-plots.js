(() => {
  "use strict";
  const zh = document.documentElement.lang === "zh-Hans";
  // Switch whole photo/scan pairs so the score and images always correspond
  // to a single specimen, even if a user changes direction quickly.
  const bends = document.querySelector(".bend-study");
  if (bends) {
    const options = bends.querySelector(".bend-options");
    const controls = [...options.querySelectorAll("button")];
    function select(index) {
      controls.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === index));
        document.getElementById(button.getAttribute("aria-controls")).hidden = i !== index;
      });
    }
    controls.forEach((button, index) => {
      button.addEventListener("click", () => select(index));
      button.addEventListener("keydown", (event) => {
        const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!delta || event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        const next = (index + delta + controls.length) % controls.length;
        controls[next].focus({ preventScroll: true });
        select(next);
      });
    });
    options.hidden = false;
  }

  // Use the published images and discrete measurements. Nothing between two
  // time points is treated as a new observation.
  const corrosion = document.querySelector(".corrosion-study");
  if (corrosion) {
    const rows = JSON.parse(corrosion.dataset.rows);
    let loaded = false;
    const figures = corrosion.querySelectorAll(".corrosion-photos svg");
    const key = corrosion.querySelectorAll(".corrosion-key strong");
    const segments = [...corrosion.querySelectorAll("[data-y]")];
    const choices = [...corrosion.querySelectorAll(".corrosion-hours button")];
    const plot = corrosion.querySelector(".corrosion-chart");
    const charts = plot.querySelectorAll(".corrosion-series");
    const slider = plot.querySelector("input");
    const mark = plot.querySelector(".corrosion-guide");
    let section = 1;
    const x = (i) => (352 * i) / (rows.length - 1);
    const y = (mm) => 165 - 12 * mm;
    const unit = (number) => number.toFixed(1) + (zh ? " 毫米" : " mm");
    const select = (buttons, active) => buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === active)));
    const render = () => {
      const index = slider.valueAsNumber;
      const sample = rows[index];
      const raw = sample.caliper[section],
        value = sample.image[section];
      key[0].textContent = unit(raw);
      key[1].textContent = unit(value);
      key[2].textContent = unit(Math.abs(raw - value));
      select(choices, index);
      select(segments, section);
      slider.setAttribute("aria-valuetext", sample.hours + (zh ? " 小时" : " hours"));
      mark.setAttribute("transform", "translate(" + x(index) + " 0)");
      plot.querySelector("rect").setAttribute("x", x(index) - 12);
      charts.forEach((g, j) => {
        const points = rows.map((r, i) => [x(i), y((j === 0 ? r.caliper : r.image)[section])]);
        g.querySelector("polyline").setAttribute("points", points.map((p) => p.join(",")).join(" "));
        g.querySelectorAll("circle").forEach((c, i) => {
          c.setAttribute("cx", points[i][0]);
          c.setAttribute("cy", points[i][1]);
          c.setAttribute("r", i === index ? 6 : 4);
        });
        const centerY = Number(segments[section].dataset.y);
        figures[j].setAttribute("viewBox", [0, centerY - 171, 96, 342].join(" "));
        const src = choices[index].dataset[j === 0 ? "photo" : "scan"];
        const image = figures[j].querySelector("image");
        if (loaded && image.getAttribute("href") !== src) image.setAttribute("href", src);
      });
    };
    const load = () => {
      loaded = true;
      render();
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            load();
            io.disconnect();
          }
        },
        { rootMargin: "300px" }
      );
      io.observe(corrosion);
    } else load();
    segments.forEach((btn, i) =>
      btn.addEventListener("click", () => {
        section = i;
        render();
      })
    );
    choices.forEach((btn, i) =>
      btn.addEventListener("click", () => {
        slider.value = i;
        render();
      })
    );
    slider.addEventListener("input", render);
    corrosion.hidden = false;
    render();
  }

  // Use the four paired readings stated in §7.3.1. Selecting one changes the
  // geometry only, so there are no interpolated scores between trials.
  const depths = document.querySelector(".depth-study");
  if (depths) {
    const rows = depths.querySelectorAll(".depth-choices button");
    const select = (row) => {
      const distance = Number(row.dataset.distance);
      const y = 46 + distance * 15;
      depths.querySelector(".depth-steel").setAttribute("transform", "translate(0 " + y + ")");
      depths.querySelector(".depth-line").setAttribute("d", "M297 46V" + y);
      depths.querySelector(".depth-label").textContent = distance + " cm";
      for (const button of rows) button.setAttribute("aria-pressed", String(button === row));
    };
    for (const button of rows) {
      button.disabled = false;
      button.addEventListener("click", () => select(button));
    }
  }
  const plot = document.querySelector(".trace-plot");
  if (plot) {
    const scope = plot.closest(".trace-scope");
    const header = scope.querySelector(".trace-header strong");
    const array = scope.querySelector(".trace-array");
    const controls = [...array.querySelectorAll("button")];
    const probe = plot.querySelector(".trace-probe");
    const time = plot.querySelector(".trace-time");
    const play = plot.querySelector(".trace-play");
    const label = play.querySelector("span");
    const icon = play.querySelector("i");
    const replay = label.textContent;
    const title = header.textContent;
    // The three printed traces work even with the full data file blocked.
    const channels = [...plot.querySelectorAll(".trace-channel")].map((line) => {
      const path = line.querySelector("polyline");
      const name = line.querySelector(".trace-label");
      return {
        path,
        name,
        original: name.textContent,
        readings: Array.from(path.points, (p) => 100 - p.y),
        height: line.querySelector("svg").viewBox.baseVal.height,
        value: line.querySelector(".trace-value"),
        dot: line.querySelector(".trace-dot"),
      };
    });
    const raster = scope.querySelector(".trace-raster");
    const sensorLabels = raster.querySelectorAll(".raster-axis span");
    const names = controls.map((button) => button.getAttribute("aria-label"));
    // Offsets vary between sensors. Compare each Z channel with its own
    // first reading, in µT, on one fixed diverging scale across all nine.
    function showRaster() {
      const ctx = raster.querySelector("canvas").getContext("2d");
      if (!ctx) return;
      const neutral = [33, 52, 89];
      for (const [row, axes] of data.entries()) {
        const z = axes[2];
        for (const [i, value] of z.entries()) {
          const delta = value - z[0];
          const end = delta < 0 ? [255, 183, 105] : [105, 251, 229];
          const level = Math.min(1, Math.abs(delta) / 70);
          const rgb = neutral.map((v, channel) => Math.round(v + (end[channel] - v) * level));
          ctx.fillStyle = "rgb(" + rgb.join(",") + ")";
          ctx.fillRect(i, row, 1, 1);
        }
      }
      raster.hidden = scope.querySelector(".raster-key").hidden = false;
    }
    const last = channels[0].readings.length - 1;
    const rate = 100;
    const picked = [4, 6, 8];
    let data, frame;
    function show(index) {
      probe.value = index;
      const seconds = (index / rate).toFixed(2);
      time.textContent = seconds + " s";
      plot.style.setProperty("--probe", (index / last) * 100 + "%");
      if (data) {
        data.forEach((axes, i) => {
          const value = axes[2][index];
          const delta = value - axes[2][0];
          const label = names[i + 1] + " · Z " + value.toFixed(2) + " µT · ΔZ " + delta.toFixed(2) + " µT";
          const button = controls[i + 1];
          button.title = label;
          button.setAttribute("aria-label", label);
        });
      }
      const values = [];
      for (const line of channels) {
        const field = line.readings[index];
        line.dot.style.top = ((100 - field) / line.height) * 100 + "%";
        line.dot.hidden = false;
        const number = field.toFixed(2).replace("-", "−");
        line.value.textContent = number;
        values.push(line.name.textContent + " " + number);
      }
      probe.setAttribute(
        "aria-valuetext",
        seconds + (zh ? " 秒，" : " seconds, ") + values.join(zh ? "，" : ", ") + (zh ? " 微特斯拉" : " microteslas")
      );
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = null;
      label.textContent = replay;
      icon.className = "ti ti-player-play-filled";
    }
    function select(number) {
      header.textContent = number ? (zh ? "传感器 " : "Sensor ") + number + " · µT" : title;
      controls.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === number));
        const active = number ? number === i : picked.includes(i);
        button.classList.toggle("trace-light", active);
        if (i) sensorLabels[i - 1].classList.toggle("trace-light", active);
      });
      channels.forEach((ch, i) => {
        ch.name.textContent = number ? ["X", "Y", "Z"][i] + (zh ? " 轴" : " axis") : ch.original;
        ch.readings = number ? data[number - 1][i] : data[picked[i] - 1][2];
        ch.path.setAttribute("points", ch.readings.map((n, j) => j + "," + (100 - n).toFixed(3)).join(" "));
      });
      const index = probe.valueAsNumber;
      show(index);
    }
    play.addEventListener("click", () => {
      if (frame != null) return stop();
      const start = performance.now();
      label.textContent = zh ? "停止" : "Stop";
      icon.className = "ti ti-player-stop-filled";
      function tick(now) {
        const index = Math.max(0, Math.round(((now - start) * rate) / 1000));
        show(Math.min(index, last));
        if (index >= last) stop();
        else frame = requestAnimationFrame(tick);
      }
      tick(start);
    });
    probe.addEventListener("pointerdown", stop);
    probe.addEventListener("input", () => {
      stop();
      show(probe.valueAsNumber);
    });
    document.addEventListener("field-motion-change", stop);
    document.addEventListener("plate-change", stop);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    plot.closest("details")?.addEventListener("toggle", stop);
    plot.querySelector(".trace-controls").hidden = false;
    show(probe.valueAsNumber);

    // RawData_1.csv contains a timestamp followed by nine quoted (x,y,z)
    // tuples at each sample. Read a single local, versioned file on demand.
    async function load() {
      try {
        const response = await fetch(scope.dataset.recording);
        if (!response.ok) return;
        const rows = (await response.text()).trim().split(/\r?\n/).slice(1);
        if (rows.length !== last + 1) return;
        const traces = Array.from({ length: 9 }, () => [[], [], []]);
        for (const [i, row] of rows.entries()) {
          const [id, timestamp] = row.split(",", 2);
          const samples = [...row.matchAll(/"\(([^)]+)\)"/g)];
          if (samples.length !== 9 || Number(id) !== i || Math.abs(Number(timestamp) - i / rate) > 1e-6) return;
          for (const [sensor, match] of samples.entries()) {
            const axes = match[1].split(",").map(Number);
            if (axes.length !== 3 || axes.some((n) => !Number.isFinite(n) || n > 100 || n < -40)) return;
            axes.forEach((n, k) => traces[sensor][k].push(n));
          }
        }
        data = traces;
        showRaster();
        controls.forEach((button, i) => button.addEventListener("click", () => select(i)));
        select(0);
        array.hidden = false;
        scope.classList.add("trace-loaded");
        array.dispatchEvent(new Event("recording-ready"));
      } catch {
        // The embedded Z samples remain available offline.
      }
    }
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            stop();
            return;
          }
          if (!data && !scope.dataset.loading) {
            scope.dataset.loading = "true";
            load();
          }
        },
        { rootMargin: "250px" }
      );
      observer.observe(scope);
    } else load();
  }

  const clearance = document.querySelector(".clearance-plot");
  if (clearance) {
    const ticks = clearance.querySelectorAll(".clearance-tick");
    const probe = clearance.querySelector(".clearance-probe");
    const values = clearance.querySelectorAll(".clearance-key b");
    const car = clearance.querySelector(".clearance-elevation");
    const readout = clearance.querySelector(".clearance-adjust strong");
    const controls = [...clearance.querySelectorAll(".clearance-adjust button")];
    function select() {
      const selected = ticks[probe.valueAsNumber];
      ticks.forEach((tick) => tick.classList.toggle("measured-height", tick === selected));
      const height = Number(selected.querySelector("b").textContent);
      car.style.setProperty("--gap", height);
      readout.textContent = height + " cm";
      controls[0].setAttribute("aria-disabled", String(probe.value === probe.min));
      controls[1].setAttribute("aria-disabled", String(probe.value === probe.max));
      values[0].textContent = selected.dataset.line + "%";
      values[1].textContent = selected.dataset.transverse + "%";
      const high = height === 35;
      for (const item of clearance.querySelectorAll("[data-height-band]")) {
        item.classList.toggle("in-range", item.dataset.heightBand === (high ? "high" : "low"));
      }
      clearance.querySelector(".tag-boundary").textContent = high
        ? zh
          ? "升到 35 厘米后，10 次经过标记，只有 5 次解码成功。"
          : "At 35 cm the reader decoded the full tag on only five of ten passes."
        : zh
          ? "当前高度 " + height + " 厘米。超过 97% 是四组高度合在一起的准确率。"
          : height + " cm is one of the four heights included in the overall result.";
      probe.setAttribute("aria-valuetext", selected.textContent.trim().replace(/\s+/g, " "));
    }
    controls.forEach((button, i) => {
      button.hidden = false;
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-disabled") === "true") return;
        i ? probe.stepUp() : probe.stepDown();
        select();
      });
    });
    // Keep vertical scrolling available on touch screens. The stepper and the
    // graph provide the same five positions without precision dragging.
    let drag = null;
    car.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.button !== 0 || !e.isPrimary) return;
      drag = { y: e.clientY, start: probe.valueAsNumber };
      car.setPointerCapture(e.pointerId);
      car.classList.add("dragging");
    });
    car.addEventListener("pointermove", (e) => {
      if (!drag || !car.hasPointerCapture(e.pointerId)) return;
      const delta = Math.round(((drag.y - e.clientY) * 224) / car.offsetWidth / 5);
      const index = Math.max(0, Math.min(ticks.length - 1, drag.start + delta));
      if (index !== probe.valueAsNumber) {
        probe.value = index;
        select();
      }
    });
    car.addEventListener("lostpointercapture", () => {
      car.classList.remove("dragging");
      drag = null;
    });
    probe.hidden = false;
    probe.addEventListener("input", select);
    select();
  }
})();
