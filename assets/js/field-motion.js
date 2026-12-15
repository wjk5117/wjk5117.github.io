// The header, browser tab, portrait and project covers share one motion setting.
(() => {
  const toggle = document.querySelector(".field-toggle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function preferenceKey() {
    if (reduced.matches) return "field-motion-reduced";
    if (navigator.connection?.saveData) return "field-motion-data-saver";
    return "field-motion";
  }
  function prefersPlayback() {
    const key = preferenceKey();
    try {
      const choice = localStorage.getItem(key);
      if (choice !== null) return choice === "on";
    } catch {
      // Without storage, respect the device preference.
    }
    return key === "field-motion";
  }

  // A Play link starts this visit only, without overwriting the saved preference.
  const url = new URL(location.href);
  let enabled = prefersPlayback();
  if (toggle && url.searchParams.get("field") === "play") {
    enabled = true;
    url.searchParams.delete("field");
    try {
      history.replaceState(history.state, "", url);
    } catch {
      // A sandboxed preview may not allow editing its URL.
    }
  }

  const icon = document.getElementById("field-icon");
  const mark = document.querySelector("canvas.field-mark");
  const darkTab = matchMedia("(prefers-color-scheme: dark)");
  const pen = mark?.getContext("2d");
  let frames, timer, start, request;
  let elapsed = 0,
    previous = -100,
    frame = 0;

  // Project meridians around a tilted bar magnet. The two ends of each
  // curve stay fixed at the poles while the planes turn about the axis.
  function draw(ctx, seconds, dark, tiny) {
    const size = ctx.canvas.width;
    ctx.setTransform(size / 100, 0, 0, size / 100, size / 2, size / 2);
    ctx.clearRect(-50, -50, 100, 100);
    ctx.rotate(-0.29);
    ctx.lineCap = "round";
    const pole = tiny ? 19 : 14;
    const count = tiny ? 6 : 10;
    const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 49);
    aura.addColorStop(0, dark ? "#63ffdc63" : "#009a992a");
    aura.addColorStop(1, "#31ddce00");
    ctx.fillStyle = aura;
    ctx.fillRect(-51, -51, 102, 102);
    const lines = dark ? ["#78edda", "#69ceff", "#a7ffca"] : ["#007b78", "#10649b", "#079977"];
    for (let i = 0; i < count; i++) {
      const angle = ((i + (tiny ? 0 : 0.5)) * Math.PI * 2) / count + (tiny ? 0 : seconds * 0.22);
      const depth = Math.sin(angle);
      const x = 43 * Math.cos(angle);
      const y = 32 * depth;
      const curve = new Path2D();
      curve.moveTo(0, -pole);
      curve.bezierCurveTo(0.38 * x, -39 + 0.38 * y, x, y - 19, x, y);
      curve.bezierCurveTo(x, y + 19, 0.38 * x, 39 + 0.38 * y, 0, pole);
      ctx.strokeStyle = lines[i % 3];
      ctx.lineWidth = tiny ? 6.5 : 2.6 + 0.4 * depth;
      ctx.globalAlpha = tiny ? 1 : 0.8 + 0.18 * depth;
      ctx.stroke(curve);
      if (!tiny) {
        ctx.save();
        ctx.scale(0.6, 0.71);
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 2.6;
        ctx.stroke(curve);
        ctx.restore();
      }
      // Stagger the pulses so adjacent lines never flash in unison.
      const t = (seconds / (tiny ? 3.2 : 2.65) + i * 0.382) % 1;
      const length = Math.hypot(x, y + pole) + Math.hypot(x, y - pole) + 15;
      ctx.globalAlpha = Math.min(1, 6 * t, 6 * (1 - t));
      ctx.lineWidth = tiny ? 9 : 3.6;
      ctx.strokeStyle = dark ? "#f1fffa" : "#04d2b0";
      ctx.setLineDash([tiny ? 3 : 10, 200]);
      ctx.lineDashOffset = -length * t;
      if (!tiny) {
        ctx.shadowBlur = 4;
        ctx.shadowColor = dark ? "#63ffda" : "#10e7be";
      }
      ctx.stroke(curve);
      ctx.shadowBlur = 0;
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
    const half = tiny ? 9.5 : 6.8;
    const end = tiny ? 29 : 23;
    const bar = new Path2D();
    bar.roundRect(-half, -end, 2 * half, 2 * end, 1.35);
    ctx.strokeStyle = dark ? "#09282f" : "#ffffff";
    ctx.lineWidth = tiny ? 5 : 4;
    ctx.stroke(bar);
    const paint = ctx.createLinearGradient(0, -end, 0, end);
    paint.addColorStop(0, "#ffad79");
    paint.addColorStop(0.499, "#f4594a");
    paint.addColorStop(0.5, "#81eaff");
    paint.addColorStop(1, "#1476cb");
    ctx.fillStyle = paint;
    ctx.fill(bar);
    if (!tiny) {
      // Narrow bevels keep the two pole faces flat at navigation size.
      ctx.save();
      ctx.clip(bar);
      ctx.fillStyle = "rgba(11,37,68,.19)";
      ctx.fillRect(half - 2.2, -end, 2.2, 2 * end);
      ctx.fillStyle = "rgba(255,255,255,.4)";
      ctx.fillRect(-half, -end, 1.6, 2 * end);
      ctx.fillRect(-half, -end, 2 * half, 1.6);
      ctx.restore();
    }
  }

  function paintMark(t) {
    if (!pen || !window.Path2D || !Path2D.prototype.roundRect) return;
    draw(pen, t, document.documentElement.dataset.theme === "dark", false);
    mark.classList.add("painted");
  }
  function animate(now) {
    if (now - previous >= 32) {
      previous = now;
      paintMark((elapsed + now - start) / 1000);
    }
    request = requestAnimationFrame(animate);
  }
  function tabFrames() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 48;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    return Array.from({ length: 32 }, (_, i) => {
      draw(ctx, i / 10, darkTab.matches, true);
      return canvas.toDataURL();
    });
  }
  function tick() {
    icon.href = frames[frame];
    frame = (frame + 1) % frames.length;
  }
  function sync() {
    if (toggle) {
      toggle.hidden = false;
      toggle.setAttribute("aria-pressed", String(enabled));
      const actions =
        document.documentElement.lang === "zh-Hans" ? ["暂停网站动画", "播放网站动画"] : ["Pause site animations", "Play site animations"];
      toggle.title = actions[enabled ? 0 : 1];
    }
    const playing = enabled && !document.hidden;
    document.documentElement.classList.toggle("field-playing", playing);
    document.dispatchEvent(new Event("field-motion-change"));
    clearInterval(timer);
    cancelAnimationFrame(request);
    const now = performance.now();
    if (start !== undefined) elapsed += now - start;
    start = undefined;
    paintMark(elapsed / 1000);
    if (!playing || !window.Path2D || !Path2D.prototype.roundRect) return;
    if (pen) {
      start = now;
      request = requestAnimationFrame(animate);
    }
    if (!icon) return;
    frames ||= tabFrames();
    if (frames) {
      // Chrome otherwise prefers the exact-size static ICO over each frame.
      document.getElementById("field-fallback")?.remove();
      icon.type = "image/png";
      tick();
      timer = setInterval(tick, 100);
    }
  }
  new MutationObserver(() => {
    if (start === undefined) paintMark(elapsed / 1000);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  darkTab.addEventListener?.("change", () => {
    frames = null;
    sync();
  });
  toggle?.addEventListener("click", () => {
    enabled = !enabled;
    sync();
    try {
      localStorage.setItem(preferenceKey(), enabled ? "on" : "off");
    } catch {
      // The button still works without local storage.
    }
  });
  let lastPreference = preferenceKey();
  function onPreferenceChange() {
    const key = preferenceKey();
    // Changes in network speed alone must not override a manual choice.
    if (lastPreference === key) return;
    lastPreference = key;
    enabled = prefersPlayback();
    sync();
  }
  reduced.addEventListener?.("change", onPreferenceChange);
  navigator.connection?.addEventListener?.("change", onPreferenceChange);
  window.addEventListener("storage", (event) => {
    if (event.key !== preferenceKey()) return;
    enabled = prefersPlayback();
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  sync();
})();
