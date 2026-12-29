// The three annotated points use the same frame, even when a video is unavailable.
(() => {
  "use strict";
  const tour = document.querySelector(".tour");
  if (!tour) return;
  const zh = document.documentElement.lang === "zh-Hans";
  const video = tour.querySelector("video");
  const play = tour.querySelector(".tour-play");
  const expand = tour.querySelector(".tour-expand");
  const pins = tour.querySelector(".tour-pins");
  const parts = tour.querySelector(".tour-parts");
  const notes = tour.querySelectorAll("figcaption > span");
  const timeline = tour.querySelector(".tour-time");
  const stage = tour.parentElement;
  const modal = document.createElement("dialog");
  const motion = () => document.documentElement.classList.contains("field-playing");
  let visible = !("IntersectionObserver" in window);
  let requested = null;
  let selected = -1;
  let broken = false;
  let paint;

  function showPart(index) {
    selected = index;
    pins.hidden = index < 0;
    if (index >= 0) video.classList.remove("tour-ready");
    [parts, pins].forEach((group) => {
      group.querySelectorAll("button").forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    });
    notes.forEach((note, i) => {
      note.hidden = i !== index + 1;
    });
  }

  function inspect(index) {
    requested = false;
    showPart(index);
    if (index < 0 && !broken) {
      requested = motion();
      if (video.readyState >= 2) video.classList.add("tour-ready");
    }
    sync();
  }
  for (const group of [parts, pins]) {
    group.querySelectorAll("button").forEach((button, i) => {
      button.addEventListener("click", () => inspect(group === parts && selected === i ? -1 : i));
    });
  }
  parts.hidden = false;

  function position() {
    if (!video.duration || selected >= 0) return;
    const t = Math.round((1000 * video.currentTime) / video.duration);
    if (Number(timeline.value) !== t) timeline.value = t;
    timeline.style.setProperty("--position", t / 10 + "%");
    timeline.setAttribute("aria-valuetext", Math.round(t / 10) + "%");
  }

  function tick() {
    position();
    if (!video.paused && !document.hidden) paint = requestAnimationFrame(tick);
  }
  function controls(playing) {
    const label = playing ? (zh ? "暂停动画" : "Pause animation") : zh ? "播放动画" : "Play animation";
    play.querySelector("i").className = "ti " + (playing ? "ti-player-pause-filled" : "ti-player-play-filled");
    play.querySelector("span").textContent = playing ? (zh ? "暂停" : "Pause") : zh ? "播放" : "Play";
    play.title = label;
    play.setAttribute("aria-label", label);
    play.hidden = broken;
    stage.classList.toggle("tour-moving", playing);
    timeline.hidden = broken || !video.duration || selected >= 0;
  }
  function sync() {
    const run =
      (visible || modal.open) && !document.hidden && !document.documentElement.classList.contains("plate-open") && (requested ?? motion()) && !broken;
    controls(run);
    if (!run) {
      video.pause();
      return;
    }
    if (!video.hasAttribute("src")) {
      video.muted = true;
      video.src = video.dataset.src;
    }
    if (video.paused)
      video.play().catch((error) => {
        if (error.name !== "AbortError" && video.paused) controls(false);
      });
  }
  video.addEventListener("error", () => {
    broken = true;
    video.classList.remove("tour-ready");
    sync();
  });
  video.addEventListener("loadedmetadata", () => {
    timeline.hidden = selected >= 0;
    position();
  });
  video.addEventListener("playing", () => {
    if (selected >= 0) return video.pause();
    video.classList.add("tour-ready");
    controls(true);
    cancelAnimationFrame(paint);
    tick();
  });
  video.addEventListener("pause", () => {
    cancelAnimationFrame(paint);
    if (video.paused) controls(false);
  });
  play.addEventListener("click", () => {
    requested = video.paused;
    if (selected >= 0) {
      showPart(-1);
      if (video.duration) video.currentTime = Number(tour.dataset.still);
    }
    sync();
  });
  timeline.addEventListener("input", () => {
    requested = false;
    sync();
    video.classList.add("tour-ready");
    video.currentTime = Math.min(video.duration - 0.025, (video.duration * timeline.value) / 1000);
    position();
  });
  document.addEventListener("field-motion-change", sync);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("plate-change", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(stage);
  }
  sync();

  if (modal.showModal) {
    modal.className = "tour-dialog";
    modal.setAttribute("aria-label", tour.getAttribute("aria-label"));
    document.body.append(modal);
    const openLabel = expand.getAttribute("aria-label");
    expand.hidden = false;
    expand.addEventListener("click", () => {
      if (modal.open) return modal.close();
      stage.style.minHeight = stage.clientHeight + "px";
      modal.append(tour);
      expand.querySelector("i").className = "ti ti-x";
      expand.setAttribute("aria-label", zh ? "关闭演示" : "Close viewer");
      modal.showModal();
      expand.focus({ preventScroll: true });
      sync();
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
    modal.addEventListener("close", () => {
      stage.append(tour);
      stage.style.minHeight = "";
      expand.querySelector("i").className = "ti ti-maximize";
      expand.setAttribute("aria-label", openLabel);
      expand.focus({ preventScroll: true });
      sync();
    });
  }

  // The hands-on figures retain native range controls for keyboard input.
  const travel = document.querySelector(".switch-travel");
  if (travel) {
    const meter = document.querySelector(".lab-travel");
    function read() {
      meter.querySelector("strong").textContent = travel.value + "%";
      meter.style.setProperty("--travel", travel.value + "%");
    }
    travel.addEventListener("input", read);
    read();
  }
  const dial = document.querySelector(".magnet-angle");
  if (dial) {
    const codes = document.querySelectorAll(".disc-code");
    const positions = document.querySelectorAll(".lab-bits button");
    positions.forEach((button, i) => {
      const bits = document.createElement("b");
      bits.textContent = codes[i].textContent;
      button.append(bits);
      button.setAttribute("aria-label", i * 45 + (zh ? " 度，编码 " : " degrees, code ") + bits.textContent.split("").join(" "));
      button.addEventListener("click", () => {
        dial.value = i;
        dial.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
    let previous = dial.valueAsNumber;
    function indicate() {
      const now = dial.valueAsNumber;
      positions.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === now));
        const digits = button.querySelector("b");
        const bits = codes[i].textContent;
        digits.textContent = bits;
        if (i !== now || previous === now) return;
        digits.replaceChildren();
        Array.from(bits).forEach((bit, j) => {
          if (bit === codes[previous].textContent[j]) return digits.append(bit);
          const changed = document.createElement("u");
          changed.className = "changed-bit";
          changed.textContent = bit;
          digits.append(changed);
        });
      });
      previous = now;
    }
    dial.addEventListener("input", indicate);
    indicate();
  }
  const snow = document.querySelector(".snow-controls");
  if (snow) {
    const rows = document.querySelectorAll(".lab-passes > div");
    const update = () => {
      const trial = document.querySelector(".snow-trial:not([hidden])");
      const counts = [10, Number(trial.dataset.camera) / 10];
      const arrow = document.querySelector('.arrow-controls [aria-pressed="true"] span').textContent.trim();
      const missed = 10 - counts[1];
      const finding = zh
        ? missed === 10
          ? "摄像头 10 次均未识别"
          : missed
            ? "摄像头漏识 " + missed + " 次"
            : "两种方法 10 次均识别正确"
        : missed === 10
          ? "camera missed every pass"
          : missed
            ? "camera missed " + missed + " of 10"
            : "both readers scored 10/10";
      document.getElementById("result-title").textContent = arrow + (zh ? "箭头 · " : " · ") + finding;
      rows.forEach((row, i) => {
        row.querySelector("strong").textContent = counts[i] + "/10";
        row.querySelectorAll("i").forEach((dot, j) => dot.classList.toggle("pass-correct", j < counts[i]));
      });
    };
    snow.closest(".study-compare").addEventListener("click", update);
    update();
  }
  // A spatial index into the published composite, not raw per-scan data.
  const replay = document.querySelector(".lab-plan button");
  if (replay) {
    const plan = replay.closest(".lab-plan");
    const slices = [...plan.querySelectorAll("g")];
    const overlay = document.querySelector(".wall-replay");
    const frames = [...overlay.querySelectorAll("mask circle")];
    const probe = overlay.querySelector(".wall-probe");
    const slider = document.querySelector(".study-split input");
    const cursor = plan.querySelector(".scan-position");
    const label = replay.querySelector("span");
    const icon = replay.querySelector("i");
    const number = plan.querySelector("strong");
    const original = number.textContent;
    const hint = document.querySelector("#split-hint");
    const initialHint = hint.textContent;
    const startLabel = label.textContent;
    let index = -1;
    let automatic = false;
    let timer;

    function state() {
      const running = automatic && motion();
      const next = !motion() && index < frames.length - 1;
      const resume = index >= 0 && index < frames.length - 1;
      icon.className = "ti " + (running ? "ti-player-pause-filled" : next ? "ti-arrow-right" : resume ? "ti-player-play-filled" : "ti-refresh");
      label.textContent = running
        ? zh
          ? "暂停"
          : "Pause"
        : next
          ? zh
            ? "下一个扫描点"
            : "Next position"
          : resume && motion()
            ? zh
              ? "继续扫描"
              : "Resume"
            : startLabel;
      plan.classList.toggle("has-position", index >= 0);
      overlay.classList.toggle("stepping", !running);
    }
    function stop() {
      clearTimeout(timer);
      automatic = false;
      index = -1;
      cursor.value = 0;
      cursor.setAttribute("aria-valuetext", zh ? "现场对比" : "Photo comparison");
      overlay.hidden = true;
      plan
        .closest(".study-result")
        .querySelectorAll("[data-value]")
        .forEach((button) => {
          button.setAttribute("aria-pressed", String(button.dataset.value === slider.value));
        });
      number.textContent = original;
      hint.textContent = initialHint;
      slices.forEach((slice) => slice.classList.remove("scan-done", "scan-current"));
      state();
    }
    function show(position) {
      clearTimeout(timer);
      if (position === frames.length) {
        slider.value = 0;
        slider.dispatchEvent(new Event("input"));
        return;
      }
      index = position;
      plan
        .closest(".study-result")
        .querySelectorAll("[data-value]")
        .forEach((button) => button.setAttribute("aria-pressed", "false"));
      overlay.hidden = false;
      hint.textContent = zh ? "返回对比" : "Compare";
      const frame = frames[index];
      probe.setAttribute("transform", "translate(" + frame.getAttribute("cx") + " " + frame.getAttribute("cy") + ")");
      cursor.value = index + 1;
      cursor.setAttribute("aria-valuetext", zh ? "第 " + (index + 1) + " 个扫描点，共 9 个" : "Scan " + (index + 1) + " of 9");
      overlay.querySelector("b").textContent = number.textContent = index + 1 + " / 9";
      slices.forEach((slice, i) => {
        slice.classList.toggle("scan-done", i < index);
        slice.classList.toggle("scan-current", i === index);
        frames[i].style.opacity = i <= index ? 1 : 0;
      });
      state();
      if (automatic && motion()) timer = setTimeout(() => show(index + 1), index === frames.length - 1 ? 1150 : 750);
    }
    replay.addEventListener("click", () => {
      if (automatic) {
        automatic = false;
        clearTimeout(timer);
        state();
        return;
      }
      automatic = motion();
      show((index + 1) % frames.length);
    });
    cursor.addEventListener("input", () => {
      automatic = false;
      if (!cursor.valueAsNumber) stop();
      else show(cursor.valueAsNumber - 1);
    });
    // The nine hit targets and the keyboard range select the same footprint.
    slices.forEach((slice, i) =>
      slice.addEventListener("click", () => {
        automatic = false;
        show(i);
      })
    );
    function pause() {
      automatic = false;
      clearTimeout(timer);
      state();
    }
    document.addEventListener("field-motion-change", pause);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
    });
    document.addEventListener("plate-change", pause);
    plan.closest(".experiment").addEventListener("study-view", () => {
      if (plan.closest(".study-result").hidden) pause();
    });
    slider.addEventListener("input", stop);
    cursor.hidden = replay.hidden = false;
    stop();
  }
})();
