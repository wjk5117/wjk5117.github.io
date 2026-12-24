(() => {
  const zh = document.documentElement.lang === "zh-Hans";
  const plot = document.querySelector(".trace-plot");
  if (plot) {
    const probe = plot.querySelector(".trace-probe");
    const time = plot.querySelector(".trace-time");
    const play = plot.querySelector(".trace-play");
    const label = play.querySelector("span");
    const icon = play.querySelector("i");
    const replay = label.textContent;
    // Each 100 Hz sample is already a point in the published polyline.
    // Keep the probes in SVG coordinates so hidden or resized figures still work.
    const channels = [...plot.querySelectorAll(".trace-line")].map((line) => ({
      points: line.querySelector("polyline").points,
      height: line.querySelector("svg").viewBox.baseVal.height,
      dot: line.querySelector(".trace-dot"),
    }));
    const last = channels[0].points.numberOfItems - 1;
    const rate = 100;
    let frame;
    function show(index) {
      probe.value = index;
      time.textContent = (index / rate).toFixed(2) + " s";
      probe.setAttribute("aria-valuetext", (index / rate).toFixed(2) + (zh ? " 秒" : " seconds"));
      plot.style.setProperty("--probe", (index / last) * 100 + "%");
      for (const { points, height, dot } of channels) {
        dot.style.top = (points.getItem(index).y / height) * 100 + "%";
        dot.hidden = false;
      }
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = null;
      label.textContent = replay;
      icon.className = "ti ti-player-play-filled";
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
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    plot.closest("details")?.addEventListener("toggle", stop);
    plot.querySelector(".trace-controls").hidden = false;
    show(probe.valueAsNumber);
  }

  const clearance = document.querySelector(".clearance-plot");
  if (clearance) {
    const ticks = clearance.querySelectorAll(".clearance-tick");
    const probe = clearance.querySelector(".clearance-probe");
    const values = clearance.querySelectorAll(".clearance-key b");
    function select() {
      const selected = ticks[probe.valueAsNumber];
      ticks.forEach((tick) => tick.classList.toggle("measured-height", tick === selected));
      values[0].textContent = selected.dataset.line + "%";
      values[1].textContent = selected.dataset.transverse + "%";
      probe.setAttribute("aria-valuetext", selected.textContent.trim().replace(/\s+/g, " "));
    }
    probe.hidden = false;
    probe.addEventListener("input", select);
    select();
  }
})();
