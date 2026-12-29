// Keep links readable and independent of the page language. Each shared link
// describes one figure, using the same controls as a visitor. Opening a link
// must not start an animation, retain tracking parameters or fetch a hidden plot.
(() => {
  "use strict";
  const study = document.querySelector(".research-study");
  if (!study) return;
  const zh = document.documentElement.lang === "zh-Hans";
  const settings = new Map();
  const viewer = study.querySelector(".experiment");
  const evidence = viewer.querySelector(".study-result");
  const selected = (root) => root.querySelector('[aria-pressed="true"]');

  function range(selector, scale = 1, offset = 0) {
    const input = study.querySelector(selector);
    if (!input) return;
    return {
      read: () => String(input.valueAsNumber * scale + offset),
      apply(value) {
        if (!/^(?:\d{1,3}|1000)$/.test(value)) return;
        const index = (Number(value) - offset) / scale;
        if (!Number.isInteger(index) || index < Number(input.min) || index > Number(input.max)) return;
        input.value = index;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      },
    };
  }
  function choices(selector, key, omit) {
    const root = study.querySelector(selector);
    if (!root) return;
    const buttons = [...root.querySelectorAll("button")];
    const id = (button) => (typeof key === "function" ? key(button) : key[buttons.indexOf(button)]);
    return {
      omit,
      read: () => id(selected(root)),
      apply(value) {
        const choice = buttons.find((button) => id(button) === value);
        if (choice && choice !== selected(root)) choice.click();
      },
    };
  }
  function figure(id, fields) {
    const controls = Object.entries(fields).filter(([, control]) => control);
    for (const [, control] of controls) control.initial = control.read();
    settings.set(id, controls);
  }

  switch (study.dataset.project) {
    case "maglens":
      figure("model", { layer: choices(".ex-choices", ["surface", "scan", "cutaway"]), frame: range(".ex-bar input") });
      figure("interactive", { photo: range(".study-split input"), scan: range(".lab-plan input") });
      figure("overview", { shape: choices(".bend-options", (b) => b.getAttribute("aria-controls").slice(6)) });
      figure("results", { distance: choices(".depth-choices", (button) => button.dataset.distance) });
      figure("hardware", { progress: range(".scan-controls input") });
      figure("corrosion", { point: choices(".corrosion-head", ["top", "middle", "bottom"]), hours: range(".corrosion-probe", 18) });
      break;
    case "dualstrike":
      figure("interactive", { travel: range(".switch-travel") });
      figure("results", {
        test: choices(".keyboard-tests", ["input", "recognition", "shielding"]),
        board: choices(".keyboard-strip", (button) => button.dataset.board, "all"),
      });
      figure("defense", { lift: range(".shield-controls input") });
      break;
    case "polaris": {
      figure("model", { start: choices(".ex-choices", ["30", "45", "60"]), frame: range(".ex-bar input") });
      figure("interactive", { angle: range(".magnet-angle", 45) });
      figure("headings", { heading: choices(".bearing-results", (b) => b.dataset.angle), progress: range(".bearing-scrub input") });
      const array = study.querySelector(".trace-array");
      if (array) {
        const sensor = choices(".trace-array", (b) => b.dataset.sensor || "compare");
        // Keep a shared sensor in language and copy links even if the CSV
        // is still loading and the plot is showing the offline comparison.
        let requested;
        figure("recording", {
          sensor: {
            read: () => (array.hidden && requested ? requested : sensor.read()),
            apply(value) {
              if (!array.hidden) return sensor.apply(value);
              if (!/^[1-9]$/.test(value)) return;
              requested = value;
              array.addEventListener("recording-ready", () => sensor.apply(value), { once: true });
            },
          },
          sample: range(".trace-probe"),
        });
      }
      break;
    }
    case "metro": {
      const trial = {
        arrow: choices(".arrow-controls", ["straight", "left", "either"]),
        snow: choices(".snow-controls", (b) => b.dataset.weather),
      };
      figure("interactive", trial);
      figure("model", { ...trial, frame: range(".ex-bar input") });
      const magnets = [...study.querySelectorAll(".road-flip button")];
      figure("decoder", {
        tag: {
          read: () => magnets.map((b) => b.dataset.pole).join(""),
          apply(code) {
            if (!/^[NS]{3}$/.test(code)) return;
            magnets.forEach((b, i) => {
              if (b.dataset.pole !== code[i]) b.click();
            });
          },
        },
        progress: range(".road-controls input"),
      });
      figure("results", { height: range(".clearance-probe", 5, 15) });
      break;
    }
  }

  const parts = study.querySelector(".tour-parts");
  if (parts) figure("ex-tour", { component: choices(".tour-parts", ["1", "2", "3"]) });

  // Only predefined choices and valid integer stops reach a control.
  const query = new URL(location.href).searchParams;
  const target = location.hash.slice(1);
  function restore(id) {
    for (const [name, control] of settings.get(id) || []) {
      if (query.getAll(name).length === 1) control.apply(query.get(name));
    }
  }
  // Switching language from another panel should keep the experiment behind
  // it. Share links still describe just the selected figure.
  const otherPanel = (id) => id === viewer.id || id === "ex-tour";
  if (otherPanel(target)) restore(evidence.id);
  restore(target);

  function paramsFor(id) {
    const params = new URLSearchParams();
    const fields = settings.get(id) || [];
    // Record related values together, even when one still has its original
    // value. For example, a camera result needs both the arrow and the snow.
    if (
      id === "injection" ||
      lastEdited === id ||
      fields.some(([, control]) => control.read() !== control.initial) ||
      (id === "hardware" && document.documentElement.classList.contains("field-playing"))
    ) {
      for (const [name, control] of fields) {
        const value = control.read();
        if (value !== control.omit) params.set(name, value);
      }
    }
    return params;
  }

  // Keep the language switch on the figure in use. Leave ordinary navigation
  // alone, including subheadings, links to the citation and the 3D viewer.
  const language = document.querySelector(".language-link");
  let lastEdited;
  function edited(event) {
    const element = event.target;
    if (element.closest("a, .lab-share, .chapter-share, .result-share, .ex-share")) return;
    const id =
      element.closest(".chapter")?.firstElementChild.id ||
      element.closest(".study-result, .study-lab")?.id ||
      element.closest("#ex-model")?.closest(".experiment")?.id;
    if (id && settings.has(id)) lastEdited = id;
  }
  viewer.querySelector("#ex-model canvas")?.addEventListener("pointerup", edited);
  study.addEventListener("input", edited);
  study.addEventListener("click", edited);
  window.addEventListener("hashchange", () => {
    lastEdited = null;
  });
  language?.addEventListener("edition-link", () => {
    let id = language.hash.slice(1);
    if (lastEdited) {
      const section = document.getElementById(lastEdited)?.closest(".chapter, .study-result, .study-lab, .experiment");
      const rect = section?.getBoundingClientRect();
      if (rect && rect.height && rect.top < innerHeight && rect.bottom > 80) id = lastEdited;
    }
    const box = viewer.getBoundingClientRect();
    const lookingAtViewer = box.bottom > 96 && box.top < innerHeight * 0.78;
    if (lookingAtViewer && (!id || [viewer.id, "ex-tour", evidence.id].includes(id))) {
      // Preserve a changed panel even when its parent also has a fragment.
      if (id || lastEdited || viewer.dataset.view !== evidence.id) id = viewer.dataset.view;
    }
    if (settings.has(id) || id === "ex-tour" || id === "model") {
      language.hash = id;
      const params = paramsFor(id);
      if (otherPanel(id)) {
        for (const [key, value] of paramsFor(evidence.id)) {
          if (!params.has(key)) params.set(key, value);
        }
      }
      if (viewer.dataset.tour) params.set("tour", viewer.dataset.tour);
      language.search = params.toString();
    }
  });

  const current = () => study.querySelector("#chapter-options [aria-current]")?.hash.slice(1);
  function enable(button, getSection) {
    if (!button) return;
    const feedback = button.parentElement.querySelector(".share-feedback");
    const icon = button.querySelector("i");
    const clear = () => {
      feedback.replaceChildren();
      icon.className = "ti ti-link";
    };
    button.hidden = false;
    let timeout;
    button.addEventListener("click", async () => {
      const id = getSection();
      if (!id) return;
      const url = new URL(location.pathname, location.origin);
      url.hash = id;
      const params = paramsFor(id);
      url.search = params.toString();
      clearTimeout(timeout);
      clear();
      const navBottom = document.querySelector("#navbar")?.getBoundingClientRect().bottom || 0;
      feedback.classList.toggle("share-below", button.getBoundingClientRect().top < navBottom + 56);
      try {
        await navigator.clipboard.writeText(url.href);
        icon.className = "ti ti-check";
        feedback.textContent = params.size ? (zh ? "已复制当前视图的链接" : "Link copied with settings") : zh ? "链接已复制" : "Link copied";
        timeout = setTimeout(clear, 3200);
      } catch {
        const field = document.createElement("input");
        field.readOnly = true;
        field.value = url.href;
        field.setAttribute("aria-label", zh ? "选中并复制链接" : "Select and copy the link");
        feedback.replaceChildren(field);
        field.addEventListener("focus", () => field.select());
        field.addEventListener("blur", clear, { once: true });
        field.addEventListener("keydown", (event) => {
          if (event.key === "Escape") button.focus();
        });
        field.focus({ preventScroll: true });
      }
    });
  }
  enable(study.querySelector(".chapter-share"), current);
  enable(study.querySelector(".lab-share"), () => "interactive");
  enable(study.querySelector(".result-share"), () => evidence.id);

  const keyFigure = study.querySelector("#injection");
  if (keyFigure) {
    function bindKeyFigure() {
      figure("injection", {
        event: choices("#injection .ex-choices", ["injection", "typing", "listening"]),
        frame: range("#injection .ex-bar input[type=range]"),
      });
      if (target === "injection") restore(target);
      enable(keyFigure.querySelector(".ex-share"), () => "injection");
    }
    // Image decoding may finish either side of this deferred script.
    if (!keyFigure.dataset.keyReady) keyFigure.addEventListener("key-figure-ready", bindKeyFigure, { once: true });
    else bindKeyFigure();
  }
})();
