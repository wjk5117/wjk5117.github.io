// Each page loads one painter. A single progress value drives the scene,
// the instrument readout and its explanation, including during reverse scrubbing.
(async () => {
  const root = document.querySelector(".experiment");
  let paint = window.paintExperiment;
  const layers = [...document.querySelectorAll(".experiment [data-key-layer]")];
  if (layers.length) {
    // Keep the labelled video in place if any render layer is missing.
    if (typeof KeyEventScene === "undefined") return;
    try {
      await Promise.all(
        layers.map(async (layer) => {
          try {
            await layer.decode();
          } catch (error) {
            if (!layer.complete || !layer.naturalWidth) throw error;
          }
        })
      );
    } catch {
      return;
    }
    const images = Object.fromEntries(layers.map((layer) => [layer.dataset.keyLayer, layer]));
    paint = (g, p, mode, zh, compact) => {
      g.save();
      g.scale(900 / 1120, 900 / 1120);
      g.translate(0, -KeyEventScene.inset);
      KeyEventScene.paint(g, { images, p, mode, zh, compact, project: true });
      g.restore();
    };
  }
  if (!root || !paint || !window.ResizeObserver || !window.Path2D || !window.CanvasRenderingContext2D?.prototype.roundRect) return;
  const q = (s) => root.querySelector(s);
  const canvas = q("canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const zh = document.documentElement.lang === "zh-Hans";
  const tr = (en, cn) => (zh ? cn : en);
  const project = root.closest(".research-study").dataset.project;
  const wall = project === "maglens",
    key = project === "dualstrike",
    road = project === "metro";
  const mount = q(".ex-mount"),
    model = q("#ex-model"),
    views = q(".ex-views");
  const hint = q(".ex-hint"),
    play = q(".ex-play"),
    seek = q(".ex-bar input[type=range]"),
    meter = q(".ex-meter"),
    caption = q("#ex-caption");
  const modal = q(".ex-wide"),
    expand = q(".ex-expand");
  const options = [...root.querySelectorAll(".ex-choices button")];
  const initialAlt = canvas.getAttribute("aria-label");
  const motion = () => document.documentElement.classList.contains("field-playing");
  const still = wall ? 0.87 : key ? 1 : 0.46;
  let mode = road ? 2 : key ? 0 : 1;
  const snowControls = [...root.querySelectorAll(".snow-controls button")];
  const arrows = [...root.querySelectorAll(".arrow-controls button")];
  let arrow = 2;
  function useRoadTrial() {
    const current = root.querySelector(".snow-trial:not([hidden])");
    arrow = Number(current.dataset.arrow);
    const index = snowControls.findIndex((b) => b.dataset.weather === current.dataset.weather);
    options.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    mode = index;
    const name = arrows[arrow].textContent.trim();
    canvas.setAttribute(
      "aria-label",
      zh ? "车辆沿行驶方向依次读到三枚磁体，识别出" + name + "箭头。" : "The car reads three magnets in sequence. Road marking: " + name + "."
    );
  }
  let t = still,
    pinned = false,
    active = false,
    playing = false,
    timer,
    previous,
    requested = false,
    observer;
  const duration = key ? KeyEventScene.duration : wall ? 9000 : 8200;
  let lastReading;
  const meterText = document.createElement("span");
  if (road) {
    meter.innerHTML =
      '<svg viewBox="0 0 12 36"><path d="M6 4V32" stroke="#ffffff4f"/>' +
      [30, 18, 6].map((y) => '<circle cx="6" cy="' + y + '" r="4.4"/>').join("") +
      "</svg>";
  } else if (!key) {
    const icon = document.createElement("i");
    icon.className = wall ? "ti ti-radar" : "ti ti-navigation";
    meter.append(icon);
  }
  meter?.append(meterText);
  function reading(label, note) {
    if (label !== lastReading) {
      meterText.textContent = label;
      lastReading = label;
      if (road) {
        meter.querySelectorAll("circle").forEach((node, i) => node.setAttribute("fill", t >= [0.3, 0.5, 0.7][i] ? "#ffdb88" : "#7490a4"));
      }
    }
    if (caption.textContent !== note) caption.textContent = note;
  }
  function describe() {
    if (wall) {
      const label = Math.round(360 * t) + "°";
      const notes = [
        tr("The three steel bars are hidden beneath 3 cm of concrete.", "三根钢筋埋在 3 厘米厚的混凝土下，从表面看不出来。"),
        t < 0.998
          ? tr("Nine sensors trace concentric circles, revealing the steel below.", "九个传感器沿同心圆采样，钢筋的轮廓逐渐显现。")
          : tr(
              "One turn covers a circle 32 cm across. Compare it with the cutaway.",
              "转一圈可扫描直径 32 厘米的圆形区域。切到剖视图看看钢筋的位置。"
            ),
        tr("The bars run 10 cm apart. Switch to Scan to trace them.", "三根钢筋的间距为 10 厘米。切回扫描成像，看看它们如何显现。"),
      ];
      reading(label, notes[mode]);
    } else if (key) {
      const { injection, listening, sensed, received } = KeyEventScene.sample(t, mode);
      const label = received
        ? listening
          ? tr("Inferred K", "识别出 K")
          : tr("K received", "收到 K")
        : sensed
          ? tr("Detected", "已感应")
          : tr("Idle", "待机");
      let note;
      if (injection) {
        note = received
          ? tr(
              "The field changed the Hall sensor reading. Tap the orange key to compare.",
              "磁场改变了霍尔传感器的读数。点一下橙色 K 键，对比正常打字。"
            )
          : tr("Watch the electromagnet below the keyboard and the orange key above it.", "留意键盘下方的电磁铁和上方的橙色键帽。");
      } else if (listening) {
        note = received
          ? tr("The magnetic signal from a real keypress can reveal which key was typed.", "正常按键产生的磁场变化可能泄露用户按下了哪个键。")
          : tr("This display shows the inferred key, separate from the computer’s input.", "屏幕显示的是根据磁场推断的按键。");
      } else {
        note = received
          ? tr(
              "The computer got the same K. Tap the coil to try it without a press.",
              "键帽下移，电脑收到了同一个 K。再点一下线圈，看看不按键时会怎样。"
            )
          : tr("The keycap moves its magnet toward the Hall sensor.", "键帽带着磁体下移，靠近霍尔传感器。");
      }

      reading(label, note);
    } else if (road) {
      const n = Number(t >= 0.3) + Number(t >= 0.5) + Number(t >= 0.7);
      const label = [tr("Straight", "直行"), tr("Left", "左转"), tr("Straight / right", "直行或右转")][arrow];
      const note =
        n === 3
          ? tr("The direction comes from the three magnetic poles read in sequence.", "传感器依次读到三枚磁体的磁极，解码出路面箭头的方向。")
          : mode === 2
            ? tr("Snow hides the arrow. The glowing dots show the magnets under the snow.", "积雪遮住了箭头。图中的光点标出了雪下磁体的位置。")
            : tr("The reader under the front bumper detects each magnet in turn.", "前保险杠下的传感器会依次读到三枚磁体。");
      reading(n === 3 ? label : n + " / 3", note);
    } else {
      const start = t < 0.095,
        end = t >= 0.878;
      const angle = [30, 45, 60][mode] + "°";
      const note = start
        ? tr("The dashed line shows where the robot would go without a correction.", "虚线表示机器人如果不纠偏，会沿着哪个方向行驶。")
        : end
          ? tr("The second tag tells the robot to stop, one meter from the first.", "机器人读到终点标记后停车。两枚标记相距一米。")
          : tr(
              "The robot reads the first tag and corrects its " + angle + " heading error.",
              "初始偏角为 " + angle + "。机器人读到起点标记后，逐渐修正航向。"
            );
      reading(
        start ? tr("Approach", "驶近起点") : end ? tr("Stop tag", "终点标记") : t < 0.26 ? tr("Start tag", "起点标记") : tr("Correcting", "修正航向"),
        note
      );
    }
    seek.setAttribute("aria-valuetext", Math.round(t * 100) + "% · " + lastReading);
  }
  // Render from the high-resolution instrument surface, without fetching a second image.
  const inspect = q(".ex-inspect");
  const focus = { x: 0.5, y: 0.53 };
  inspect.title = inspect.getAttribute("aria-label");
  let magnified = false;
  function loupe(width) {
    const radius = Math.min(139, width * 0.166);
    const scale = canvas.width / width;
    const r = scale * radius;
    const x = canvas.width * focus.x,
      y = canvas.height * focus.y;
    const bound = (v, size) => Math.max(r + 4 * scale, Math.min(size - r - 4 * scale, v));
    const x0 = bound(x, canvas.width),
      y0 = bound(y, canvas.height);
    const sx = Math.max(0, Math.min(canvas.width - r, x - r / 2)),
      sy = Math.max(0, Math.min(canvas.height - r, y - r / 2));
    ctx.save();
    ctx.translate(x0, y0);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();
    ctx.drawImage(canvas, sx, sy, r, r, -r, -r, r * 2, r * 2);
    ctx.restore();
    ctx.shadowColor = "#02181b99";
    ctx.shadowBlur = 14 * scale;
    ctx.strokeStyle = "#011e27b8";
    ctx.lineWidth = 6 * scale;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#edfffd";
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      ctx.fillStyle = i % 4 ? "#ffffffa8" : "#fff";
      ctx.fillRect(-scale, r - 2 * scale, 2 * scale, -(i % 4 ? 3 : 8) * scale);
    }
    ctx.restore();
  }
  function moveGlass(e) {
    const r = canvas.getBoundingClientRect();
    focus.x = Math.max(0.01, Math.min(0.99, (e.clientX - r.left) / r.width));
    focus.y = Math.max(0.01, Math.min(0.99, (e.clientY - r.top) / r.height));
    render();
  }
  function magnify(on) {
    magnified = on;
    inspect.setAttribute("aria-pressed", String(on));
    model.classList.toggle("ex-magnified", on);
    label(inspect, on ? "ti-zoom-out" : "ti-zoom-in", on ? tr("Close magnifier", "关闭放大镜") : tr("Magnifying glass", "局部放大镜"));
    if (on) {
      focus.x = 0.5;
      focus.y = key ? 0.52 : 0.5;
      hint.hidden = true;
    }
    render();
  }
  inspect.addEventListener("click", () => magnify(!magnified));
  inspect.addEventListener("keydown", (e) => {
    if (!magnified) return;
    const delta = { ArrowUp: [0, -0.06], ArrowDown: [0, 0.06], ArrowLeft: [-0.045, 0], ArrowRight: [0.045, 0] }[e.key];
    if (!delta) return;
    e.preventDefault();
    focus.x = Math.max(0, Math.min(1, focus.x + delta[0]));
    focus.y = Math.max(0, Math.min(1, focus.y + delta[1]));
    render();
  });
  model.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && magnified) {
      e.preventDefault();
      magnify(false);
    }
  });
  function render() {
    const width = canvas.clientWidth;
    if (!width) return;
    // A high resolution backing surface keeps fine component edges sharp at zoom.
    const size = Math.min(2520, Math.max(magnified ? 1620 : 900, Math.round(width * Math.max(magnified ? 2.75 : 1.6, devicePixelRatio || 1))));
    if (canvas.width !== size) {
      canvas.width = size;
      canvas.height = Math.round((size * 5) / 9);
    }
    ctx.save();
    ctx.setTransform(canvas.width / 900, 0, 0, canvas.height / 500, 0, 0);
    paint(ctx, t, mode, zh, width < 510, arrow);
    ctx.restore();
    if (magnified) loupe(width);
    seek.value = Math.round(t * 1000);
    seek.style.setProperty("--played", t * 100 + "%");
    describe();
  }
  function label(button, icon, text) {
    button.firstElementChild.className = "ti " + icon;
    button.title = text;
    button.setAttribute("aria-label", text);
  }
  function tick(now) {
    if (!playing) return;
    if (previous == null) previous = now;
    if (now - previous >= 1000 / 36) {
      t = Math.min(1, t + Math.min(90, now - previous) / duration);
      previous = now;
      render();
      if (t >= 1) {
        requested = false;
        sync();
        return;
      }
    }
    timer = requestAnimationFrame(tick);
  }
  function sync() {
    const next = requested && active && !document.hidden && !document.documentElement.classList.contains("plate-open") && !model.hidden;
    if (next !== playing) {
      playing = next;
      cancelAnimationFrame(timer);
      previous = null;
      if (playing) timer = requestAnimationFrame(tick);
    }
    model.classList.toggle("tour-moving", playing);
    if (playing) label(play, "ti-player-pause-filled", tr("Pause model", "暂停演示"));
    else if (t === 1) label(play, "ti-refresh", tr("Replay model", "重播演示"));
    else label(play, "ti-player-play-filled", tr("Play model", "播放演示"));
  }
  function jump(progress, run = false) {
    t = Math.max(0, Math.min(1, progress));
    requested = run;
    pinned = !run;
    hint.hidden = true;
    render();
    sync();
  }
  function toggle() {
    jump(t === 1 ? 0 : t, !playing);
  }
  play.addEventListener("click", toggle);
  let seekStart;
  seek.addEventListener("pointerdown", (e) => {
    if (e.isPrimary) seekStart = [t, requested];
  });
  seek.addEventListener("pointercancel", (e) => {
    if (e.isPrimary && seekStart) jump(...seekStart);
  });
  seek.addEventListener("input", () => jump(seek.valueAsNumber / 1000));
  options.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === mode));
    button.addEventListener("click", () => {
      options[mode].setAttribute("aria-pressed", "false");
      mode = i;
      button.setAttribute("aria-pressed", "true");
      if (key) canvas.setAttribute("aria-label", KeyEventScene.description(mode, zh, initialAlt));
      if (road && snowControls[i].getAttribute("aria-pressed") !== "true") snowControls[i].click();
      if (wall || road) {
        // Compare the layers/weather at the exact same place, even mid-sweep.
        jump(t);
      } else jump(motion() ? 0 : still, motion());
    });
  });
  // Turn the arm in the plane of the slab. A horizontal drag follows the cars.
  function turn(event) {
    if (!wall) return 0;
    const r = canvas.getBoundingClientRect();
    return paint.turn(((event.clientX - r.left) * 900) / r.width, ((event.clientY - r.top) * 500) / r.height);
  }
  const keyTarget = key ? KeyEventScene.targets(canvas, () => mode, true) : null;
  let drag;
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    if (magnified) {
      moveGlass(e);
      return;
    }
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, initial: t, wasPlaying: requested, moved: false, angle: turn(e) };
    jump(t);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (magnified && e.isPrimary) {
      moveGlass(e);
      return;
    }
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    if (wall) {
      const a = turn(e);
      let change = a - drag.angle;
      if (Math.abs(change) > 0.5) change -= Math.sign(change);
      drag.angle = a;
      const next = t + change;
      jump(next > 1 ? next - 1 : next < 0 ? next + 1 : next);
    } else jump(drag.initial + dx / (canvas.clientWidth * 0.7));
  });
  canvas.addEventListener("pointerup", (e) => {
    if (drag?.id !== e.pointerId) return;
    if (key && !drag.moved) {
      const target = keyTarget(e);
      if (!motion() && target === mode && t === 1) jump(0);
      else options[target ?? mode].click();
    } else if (!drag.moved) jump(wall ? turn(e) : t === 1 ? 0 : t, wall ? false : !drag.wasPlaying);
    drag = null;
  });
  canvas.addEventListener("pointercancel", (e) => {
    if (drag?.id === e.pointerId) {
      jump(drag.initial, drag.wasPlaying);
      drag = null;
    }
  });
  // The trial and its illustration share the arrow and snow setting, but
  // moving the car never changes a measured value.
  if (road) {
    useRoadTrial();
    for (const button of [...arrows, ...snowControls]) {
      button.addEventListener("click", () => {
        useRoadTrial();
        if (!model.hidden) render();
      });
    }
  }
  root.addEventListener("study-view", () => {
    if (!model.hidden) render();
    sync();
  });
  if (modal.showModal) {
    const openLabel = expand.getAttribute("aria-label");
    expand.title = openLabel;
    expand.addEventListener("click", () => {
      if (modal.open) return modal.close();
      mount.style.minHeight = mount.clientHeight + "px";
      modal.append(model);
      modal.showModal();
      render();
      label(expand, "ti-x", tr("Close model", "关闭大图"));
      expand.focus({ preventScroll: true });
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
    modal.addEventListener("close", () => {
      mount.append(model);
      mount.style.minHeight = "";
      label(expand, "ti-maximize", openLabel);
      render();
      expand.focus({ preventScroll: true });
    });
  } else expand.hidden = true;
  // Leave the video intact if a browser cannot draw the canvas.
  model.hidden = false;
  try {
    render();
  } catch (error) {
    model.hidden = true;
    console.warn(error);
    return;
  }
  model.hidden = true;
  root.dispatchEvent(new Event("model-ready"));
  new ResizeObserver(render).observe(canvas);
  requested = motion();
  if (requested) {
    t = 0;
    render();
  }
  const updateVisibility = () => {
    active = modal.open || (canvas.getBoundingClientRect().bottom > 0 && canvas.getBoundingClientRect().top < innerHeight);
    sync();
  };
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(updateVisibility);
    observer.observe(canvas);
  }
  updateVisibility();
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("plate-change", sync);
  document.addEventListener("field-motion-change", () => {
    // A manually positioned frame (including a link to one) should survive
    // tab switches and changes to the system's preferred color scheme.
    requested = motion() && t < 1 && !(key && pinned);
    sync();
  });
  // The project links can restore the scene once all three layers are ready.
  if (key) {
    root
      .closest(".research-study")
      .querySelector('.lab-shortcut[href="#injection"]')
      ?.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
        if (model.hidden) views.querySelector('[aria-controls="ex-model"]').click();
        if (magnified) magnify(false);
        options[0].click();
        // This dedicated replay link, like the Play button, is intentional even
        // when autoplay is disabled.
        if (!motion()) jump(0, true);
      });
    root.dataset.keyReady = "true";
    root.dispatchEvent(new Event("key-figure-ready"));
  }
  document.fonts.ready.then(render);
  // Delay the gesture hint until the model actually becomes visible.
  let hintTimer;
  function explain() {
    if (hint.hidden || hintTimer || !motion() || model.hidden) return;
    hintTimer = setTimeout(() => {
      hint.hidden = true;
    }, 4900);
  }
  root.addEventListener("study-view", explain);
  explain();
})();
