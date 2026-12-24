(() => {
  const zh = document.documentElement.lang === "zh-Hans";
  const study = document.querySelector(".research-study");
  // The instrument stays fixed while the field shifts subtly with the pointer.
  const hero = study.querySelector(".study-intro");
  const field = hero.querySelector(".study-field");
  if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
    hero.addEventListener("pointermove", (e) => {
      if (!document.documentElement.classList.contains("field-playing")) return;
      const box = hero.getBoundingClientRect();
      field.style.setProperty("--drift-x", ((e.clientX - box.left) / box.width - 0.5) * 28 + "px");
      field.style.setProperty("--drift-y", ((e.clientY - box.top) / box.height - 0.5) * 35 + "px");
    });
    hero.addEventListener("pointerleave", () => {
      field.style.removeProperty("--drift-x");
      field.style.removeProperty("--drift-y");
    });
  }
  // Replay the two scanner paths together.
  const coverage = study.querySelector(".scan-pair");
  if (coverage) {
    const replay = study.querySelector(".scan-repeat");
    function run() {
      coverage.classList.remove("scan-follow");
      void coverage.offsetWidth;
      coverage.classList.add("scan-follow");
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && document.documentElement.classList.contains("field-playing")) {
      replay.hidden = false;
      replay.addEventListener("click", run);
      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.intersectionRatio < 0.45) return;
            if (document.documentElement.classList.contains("field-playing")) run();
            observer.disconnect();
          },
          { threshold: 0.45 }
        );
        observer.observe(coverage);
      }
    }
  }
  const shields = study.querySelector(".shield-reveal");
  if (shields) {
    shields.hidden = false;
    const label = shields.querySelector("span");
    const initial = label.textContent;
    shields.addEventListener("click", () => {
      const lifted = study.querySelector(".defense-pair").classList.toggle("shields-raised");
      shields.setAttribute("aria-pressed", String(lifted));
      label.textContent = lifted ? (zh ? "放回屏蔽层" : "Lower shields") : initial;
    });
  }

  // Direct manipulation and the slider feed the same diagram and readout.
  function setRange(input, value) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // A native slider can jump on touch-down before the browser takes over a vertical scroll.
  for (const range of study.querySelectorAll('.study-lab input[type="range"], .trace-probe, .clearance-probe')) {
    let touch;
    range.addEventListener("pointerdown", (event) => {
      if (event.isPrimary && event.pointerType === "touch") touch = { id: event.pointerId, value: range.value };
    });
    range.addEventListener("pointercancel", (event) => {
      if (touch?.id === event.pointerId && range.value !== touch.value) setRange(range, touch.value);
      touch = null;
    });
    range.addEventListener("pointerup", () => {
      touch = null;
    });
  }

  const slider = study.querySelector(".study-split input");
  if (slider) {
    const split = slider.closest(".study-split");
    const update = () => {
      split.style.setProperty("--split", slider.value + "%");
      slider.setAttribute(
        "aria-valuetext",
        zh
          ? "照片 " + slider.value + "%，重建图像 " + (100 - slider.value) + "%"
          : slider.value + "% photo, " + (100 - slider.value) + "% reconstruction"
      );
    };
    slider.addEventListener("input", update);
    study.querySelectorAll("[data-value]").forEach((button) => {
      button.addEventListener("click", () => setRange(slider, button.dataset.value));
    });
    update();
  }

  const travel = study.querySelector(".switch-travel");
  if (travel) {
    const panel = study.querySelector(".switch-panel");
    // A stationary hit area keeps the moving key under a finger or mouse.
    const key = document.createElement("button");
    key.type = "button";
    key.className = "switch-press";
    key.setAttribute("aria-label", zh ? "按住键帽" : "Press and hold the key");
    key.setAttribute("aria-describedby", "switch-hint");
    panel.append(key);
    let releaseTimer;
    let held = false;
    let savedTravel;
    const updateSwitch = () => {
      clearTimeout(releaseTimer);
      const distance = Number(travel.value);
      study.querySelector(".switch-key").setAttribute("transform", `translate(0 ${8 + distance * 0.5})`);
      study.querySelector(".switch-field").style.opacity = 0.2 + distance * 0.008;
      travel.setAttribute("aria-valuetext", zh ? "按键行程 " + distance + "%" : distance + "% of key travel");
    };
    const press = () => {
      held = true;
      setRange(travel, travel.max);
    };
    const release = () => {
      if (!held) return;
      held = false;
      // Leave a short tap visible long enough to see the full stroke.
      releaseTimer = setTimeout(() => setRange(travel, travel.min), 110);
    };
    key.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      savedTravel = travel.value;
      key.setPointerCapture(event.pointerId);
      press();
    });
    key.addEventListener("pointercancel", (event) => {
      if (!event.isPrimary) return;
      held = false;
      setRange(travel, savedTravel);
    });
    key.addEventListener("lostpointercapture", release);
    key.addEventListener("blur", release);
    window.addEventListener("blur", release);
    key.addEventListener("keydown", (event) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      if (!event.repeat) press();
    });
    key.addEventListener("keyup", (event) => {
      if (event.key === " " || event.key === "Enter") release();
    });
    key.addEventListener("click", (event) => {
      if (event.detail === 0 && !held) {
        press();
        release();
      }
    });
    travel.addEventListener("input", updateSwitch);
    study.querySelectorAll("[data-travel]").forEach((button) => {
      button.addEventListener("click", () => setRange(travel, button.dataset.travel));
    });
    updateSwitch();
  }

  const rotor = study.querySelector(".magnet-angle");
  if (rotor) {
    const labels = study.querySelectorAll(".disc-code");
    const magnet = study.querySelector(".disc-rotor");
    const dial = magnet.parentElement;
    dial.classList.add("disc-dial");
    let rotation = Number(rotor.value) * 45;
    function updateAngle() {
      const index = Number(rotor.value);
      const angle = index * 45;
      const bits = labels[index].textContent;
      // Take the short way across the 315° / 0° boundary.
      rotation += ((angle - (rotation % 360) + 540) % 360) - 180;
      magnet.style.transform = `rotate(${rotation}deg)`;
      labels.forEach((label, i) => label.classList.toggle("selected-code", i === index));
      study.querySelector(".angle-output").textContent = angle + "°";
      study.querySelector(".bit-output").textContent = bits;
      rotor.setAttribute("aria-valuetext", angle + (zh ? " 度，编码 " : " degrees, code ") + bits.split("").join(" "));
    }
    let initial;
    function pointTo(event) {
      // Work in the dial's local coordinates even as its SVG resizes.
      const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(dial.getScreenCTM().inverse());
      if (Math.hypot(x, y) < 18) return;
      const index = Math.round((Math.atan2(x, -y) * 4) / Math.PI);
      const sector = (index + labels.length) % labels.length;
      if (sector !== rotor.valueAsNumber) setRange(rotor, sector);
    }
    dial.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      initial = rotor.value;
      dial.setPointerCapture(event.pointerId);
      rotor.focus({ preventScroll: true });
      pointTo(event);
    });
    dial.addEventListener("pointermove", (event) => {
      if (dial.hasPointerCapture(event.pointerId)) pointTo(event);
    });
    // Some mobile browsers ignore touch-action on SVG groups. Reserve a
    // one-finger drag on the magnet only, leaving the outer ring scrollable.
    magnet.addEventListener(
      "touchmove",
      (event) => {
        if (event.touches.length === 1 && event.cancelable) event.preventDefault();
      },
      { passive: false }
    );
    dial.addEventListener("pointercancel", (event) => {
      if (!dial.hasPointerCapture(event.pointerId)) return;
      setRange(rotor, initial);
    });
    rotor.addEventListener("input", updateAngle);
    study.querySelectorAll("[data-turn]").forEach((button) => {
      button.addEventListener("click", () => {
        setRange(rotor, (rotor.valueAsNumber + Number(button.dataset.turn) + labels.length) % labels.length);
      });
    });
    updateAngle();
  }

  const snow = study.querySelector(".snow-results");
  if (snow) {
    const comparison = snow.closest(".study-compare");
    const trials = snow.querySelectorAll(".snow-trial");
    comparison.querySelectorAll(".arrow-controls button, .snow-controls button").forEach((button) => {
      button.addEventListener("click", () => {
        for (const option of button.parentElement.children) option.setAttribute("aria-pressed", String(option === button));
        const { arrow } = comparison.querySelector(".arrow-controls [aria-pressed='true']").dataset;
        const { weather } = comparison.querySelector(".snow-controls [aria-pressed='true']").dataset;
        for (const trial of trials) trial.hidden = trial.dataset.arrow !== arrow || trial.dataset.weather !== weather;
      });
    });
  }

  const citation = study.querySelector("#cite");
  if (citation) {
    study.querySelector(".cite-link").addEventListener("click", () => {
      citation.open = true;
    });
    citation.querySelector("button").addEventListener("click", async () => {
      const status = citation.querySelector('[role="status"]');
      try {
        await navigator.clipboard.writeText(citation.querySelector("pre").textContent.trim());
        status.textContent = zh ? "已复制" : "Copied!";
      } catch {
        status.textContent = zh ? "请选中并复制上方的引用。" : "Please select and copy the citation above.";
      }
    });
  }

  // Keep the complete, linkable article in the HTML. With JS, readers can
  // explore a single section, switch to the full text, or open a deep link.
  const body = study.querySelector(".study-body");
  const text = body.querySelector(".study-text");
  const nav = body.querySelector("nav");
  const links = [...nav.querySelectorAll("a")];
  const mode = body.querySelector(".chapter-mode");
  const chapters = new Map();
  let current = body.dataset.featured;
  let full = false;

  function mark(id) {
    current = id;
    for (const link of links) {
      if (link.hash === "#" + id) {
        link.setAttribute("aria-current", "location");
        if (nav.scrollWidth > nav.clientWidth) {
          nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
        }
      } else link.removeAttribute("aria-current");
    }
  }
  function selectChapter(id) {
    if (!chapters.has(id)) return;
    mark(id);
    for (const [key, chapter] of chapters) {
      chapter.hidden = !full && key !== id;
    }
    body.classList.toggle("chapter-view", !full);
  }
  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    const chapter = target?.closest(".chapter");
    if (!chapter) return;
    const wasHidden = chapter.hidden;
    selectChapter(chapter.firstElementChild.id);
    const extra = target.closest("details");
    if (extra) extra.open = true;
    // On Back/Forward the browser may have tried to scroll while hidden.
    if (wasHidden) target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  function organizeChapters() {
    const headings = [...text.querySelectorAll(":scope > h2")];
    if (!headings.some((h) => h.id === current) || headings.some((h) => !links.some((link) => link.hash === "#" + h.id))) return;
    let chapter;
    for (const child of [...text.children]) {
      if (child.matches("h2")) {
        chapter = document.createElement("section");
        chapter.className = "chapter";
        chapter.setAttribute("aria-labelledby", child.id);
        child.tabIndex = -1;
        chapters.set(child.id, chapter);
        text.insertBefore(chapter, child);
      }
      chapter?.append(child);
    }
    const moreLabel = body.querySelector(".chapter-more")?.textContent;
    // Fade overflowing edges of the mobile chapter menu without hiding the end links.
    function edges() {
      nav.style.setProperty("--start", nav.scrollLeft > 2 ? "transparent" : "black");
      nav.style.setProperty("--end", nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 2 ? "transparent" : "black");
    }
    nav.addEventListener("scroll", edges, { passive: true });
    window.addEventListener("resize", () => {
      mark(current);
      edges();
    });
    const featured = chapters.get(current);
    const figure = featured.querySelector("figure");
    if (figure?.nextElementSibling && moreLabel) {
      const more = document.createElement("details");
      more.className = "chapter-extra";
      const summary = document.createElement("summary");
      summary.textContent = moreLabel;
      more.append(summary);
      while (figure.nextElementSibling) more.append(figure.nextElementSibling);
      featured.append(more);
    }
    body.querySelector(".chapter-heading").hidden = false;
    selectChapter(current);
    reveal(location.hash);
    edges();
    study.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
      const target = document.getElementById(link.hash.slice(1));
      const section = target?.closest(".chapter");
      if (section) selectChapter(section.firstElementChild.id);
    });
    window.addEventListener("hashchange", () => reveal(location.hash));
    const label = mode.querySelector("span");
    const initial = label.textContent;
    mode.addEventListener("click", () => {
      full = !full;
      const extra = featured.querySelector(".chapter-extra");
      if (extra) {
        if (full) extra.dataset.previous = String(extra.open);
        extra.open = full || extra.dataset.previous === "true";
      }
      mode.setAttribute("aria-pressed", String(full));
      label.textContent = full ? (zh ? "分节阅读" : "Read by section") : initial;
      mode.querySelector("i").className = "ti " + (full ? "ti-list-details" : "ti-align-left");
      selectChapter(full ? headings[0].id : current);
    });
    const highlight = () => {
      if (!full) return;
      const visible = headings.filter((h) => h.getBoundingClientRect().top <= 150);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const active = atEnd ? headings.at(-1) : visible.at(-1) || headings[0];
      if (active.id !== current) mark(active.id);
    };
    window.addEventListener("scroll", highlight, { passive: true });
    window.addEventListener("beforeprint", () => {
      for (const chapter of chapters.values()) chapter.hidden = false;
      for (const note of text.querySelectorAll(".chapter-extra:not([open])")) {
        note.dataset.print = "";
        note.open = true;
      }
    });
    window.addEventListener("afterprint", () => {
      for (const note of text.querySelectorAll("[data-print]")) {
        note.open = false;
        delete note.dataset.print;
      }
      selectChapter(current);
    });
  }
  organizeChapters();

  const dialog = study.querySelector(".study-dialog");
  if (!dialog?.showModal) return;
  const image = dialog.querySelector("img");
  const toggle = dialog.querySelector(".toggle-size");
  function setScale(actual) {
    image.style.width = actual ? "auto" : "100%";
    image.style.maxHeight = actual ? "none" : "64dvh";
    toggle.textContent = zh ? (actual ? "适应屏幕" : "原始尺寸") : actual ? "Fit to screen" : "Full size";
    toggle.setAttribute("aria-pressed", String(actual));
    image.parentElement.scrollTo(0, 0);
  }
  toggle.addEventListener("click", () => setScale(toggle.getAttribute("aria-pressed") !== "true"));
  dialog.querySelector(".close-figure").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  for (const link of study.querySelectorAll(".research-figure a")) {
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      dialog.querySelector("a").href = link.href;
      dialog.querySelector("p").textContent = link.nextElementSibling.textContent;
      dialog.showModal();
      setScale(false);
    });
  }
})();
