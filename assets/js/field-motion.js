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
  const edge = document.getElementById("field-edge");
  const darkTab = matchMedia("(prefers-color-scheme: dark)");
  let frames, timer;
  let frame = 0;

  // Many browsers freeze animated image favicons. Reuse a short loop of small
  // PNGs drawn from the header, dropping the middle arc to stay legible at 16px.
  function tabFrames() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const arcs = new Path2D(edge.getAttribute("d") + document.getElementById("field-inner").getAttribute("d"));
    const length = edge.getTotalLength();
    ctx.translate(16, 16);
    ctx.scale(32 / 48, 32 / 48);
    ctx.rotate((-24 * Math.PI) / 180);
    ctx.lineWidth = 3.75;
    ctx.strokeStyle = ctx.fillStyle = darkTab.matches ? "#80e5ca" : "#006e60";
    function dot(x, y, radius) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    return Array.from({ length: 32 }, (_, i) => {
      ctx.clearRect(-36, -36, 72, 72);
      dot(0, 0, 3.7);
      for (const offset of [8, 24]) {
        ctx.stroke(arcs);
        const phase = ((i + offset) % 32) / 32;
        const point = edge.getPointAtLength(length * phase);
        dot(point.x, point.y, 4.4 * Math.min(1, phase * 8, (1 - phase) * 8));
        ctx.scale(-1, 1);
      }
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
    if (!playing || !icon || !edge || !window.Path2D) return;
    frames ||= tabFrames();
    if (frames) {
      // Chrome otherwise prefers the exact-size static ICO over each frame.
      document.getElementById("field-fallback")?.remove();
      icon.type = "image/png";
      tick();
      timer = setInterval(tick, 100);
    }
  }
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
