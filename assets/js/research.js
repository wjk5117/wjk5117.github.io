(() => {
  "use strict";
  const zh = document.documentElement.lang === "zh-Hans";
  const study = document.querySelector(".research-study");
  const paperTitle = (page) => (zh ? `在新标签页中阅读论文第 ${page} 页（PDF）` : `Open page ${page} of the paper (PDF) in a new tab`);
  // Keep the current experiment intact when a reader checks the cited figure.
  for (const link of study.querySelectorAll('a[href*=".pdf#page="]')) {
    const page = new URLSearchParams(link.hash.slice(1)).get("page");
    link.target = "_blank";
    link.relList.add("noopener");
    link.title ||= paperTitle(page);
  }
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
  const sample = study.querySelector(".keyboard-study");
  if (sample) {
    const tests = [...sample.querySelectorAll("[data-group-ids]")];
    const boards = [...sample.querySelectorAll("[data-board]")];
    const note = sample.querySelector(".keyboard-scope");
    const notes = sample.querySelector(".keyboard-notes");
    const link = study.querySelector(".result-citation");
    const summary = (test) => document.getElementById(test.getAttribute("aria-controls"));
    const covers = (test, id) => test.dataset.groupIds.split(" ").includes(id);
    // Only the recognition study reports these two individual rates.
    // Keep the aggregate caption for the other tests.
    const individual = tests
      .filter((item) => item.dataset.accuracy)
      .map((test) => {
        const value = summary(test).querySelector("strong");
        const caption = summary(test).querySelector("small");
        const overall = [value.textContent, caption.textContent];
        const accuracy = test.dataset.accuracy.split(" ");
        return (id, label) => {
          const rate = accuracy[test.dataset.groupIds.split(" ").indexOf(id)];
          value.textContent = rate || overall[0];
          caption.textContent = rate ? label : overall[1];
        };
      });
    let selected = tests[0];
    let focus = "all";
    function showTest(test) {
      selected = test;
      const page = test.dataset.page;
      link.hash = "page=" + page;
      link.firstChild.textContent = zh ? `第 ${page} 页 ` : `p. ${page} `;
      link.title = paperTitle(page);
      for (const button of tests) {
        button.setAttribute("aria-pressed", String(button === selected));
        summary(button).hidden = button !== selected;
      }
      for (const board of boards) {
        const id = board.dataset.board;
        board.classList.toggle("in-study", covers(test, id));
        board.setAttribute("aria-pressed", String(id === focus));
      }
      for (const cell of sample.querySelectorAll("[data-col]")) cell.classList.toggle("keyboard-focus", cell.dataset.col === focus);
      const label = zh ? focus + " 号键盘" : "Keyboard " + focus;
      for (const update of individual) update(focus, label);
      note.hidden = focus === "all";
      notes.hidden = !note.hidden && !covers(test, focus);
      if (!note.hidden) {
        const included = tests.filter((item) => covers(item, focus)).map((item) => item.firstElementChild.textContent);
        if (notes.hidden) {
          note.textContent = zh
            ? `${label}未纳入这项实验，只测试了${included.join("和")}。`
            : `${label} was not in this test. It was evaluated for ${included.join(" and ").toLowerCase()} only.`;
        } else {
          note.textContent = label + " · " + included.join(zh ? "、" : " · ");
        }
      }
    }
    for (const board of boards) {
      board.disabled = false;
      board.addEventListener("click", () => {
        const id = board.dataset.board;
        focus = focus === id ? "all" : id;
        showTest(selected);
      });
    }
    for (const button of tests) {
      button.disabled = false;
      button.addEventListener("click", () => showTest(button));
    }
    showTest(tests[0]);
  }
  const shields = study.querySelector(".shield-reveal");
  if (shields) {
    const controls = shields.parentElement;
    const range = controls.querySelector("input");
    const pair = study.querySelector(".defense-pair");
    const label = shields.querySelector("span");
    const initial = label.textContent;
    const setShieldHeight = (level, animate) => {
      const lifted = level > 0;
      pair.classList.toggle("shields-moving", animate);
      pair.classList.toggle("shields-raised", lifted);
      pair.style.setProperty("--lift", level / 100);
      range.setAttribute("aria-valuetext", level + "%");
      shields.setAttribute("aria-pressed", String(lifted));
      label.textContent = lifted ? (zh ? "放回屏蔽层" : "Lower shields") : initial;
    };
    controls.hidden = false;
    shields.addEventListener("click", () => {
      range.value = Number(range.value) > 0 ? 0 : 100;
      setShieldHeight(Number(range.value), true);
    });
    range.addEventListener("input", () => setShieldHeight(Number(range.value), false));
    setShieldHeight(Number(range.value), false);
  }

  // Direct manipulation and the slider feed the same diagram and readout.
  function setRange(input, value) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // A native slider can jump on touch-down before the browser takes over a vertical scroll.
  for (const range of study.querySelectorAll('.study-lab input[type="range"], .study-result input[type="range"], .trace-probe, .clearance-probe')) {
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
      for (const button of study.querySelectorAll(".wall-measured [data-value]")) {
        button.setAttribute("aria-pressed", String(button.dataset.value === slider.value));
      }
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
      study.querySelectorAll(".bit-lights rect").forEach((light, i) => {
        light.setAttribute("fill", bits[i] === "1" ? "#ffdf8f" : "#49618e");
      });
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

  const narrow = matchMedia("(max-width: 899px)");
  const picker = nav.querySelector(".chapter-picker");
  const actions = body.querySelector(".chapter-actions");
  const options = nav.querySelector("#chapter-options");
  const choose = picker.querySelector(".chapter-choose");
  const previous = picker.querySelector(".chapter-prev");
  const next = picker.querySelector(".chapter-next");
  const titleFor = (link) =>
    [...link.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent)
      .join("")
      .trim();

  function expandList(expand) {
    choose.setAttribute("aria-expanded", String(expand && narrow.matches));
    options.hidden = narrow.matches && !expand;
  }
  function setupPicker() {
    // On small screens a section link lands below the heading. Keep copying
    // available beside the section name without scrolling away from its data.
    if (narrow.matches) picker.append(actions);
    else mode.before(actions);
    picker.hidden = !narrow.matches;
    expandList(false);
    nav.classList.toggle("has-picker", narrow.matches);
  }
  function enableMenu() {
    narrow.addEventListener("change", setupPicker);
    setupPicker();
    choose.addEventListener("click", () => expandList(options.hidden));
    actions.addEventListener("click", () => expandList(false));
    choose.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown") return;
      e.preventDefault();
      expandList(true);
      options.querySelector("a[aria-current]")?.focus();
    });
    nav.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && narrow.matches && !options.hidden) {
        expandList(false);
        choose.focus({ preventScroll: true });
        return;
      }
      const from = links.indexOf(e.target);
      if (from < 0 || e.altKey || e.metaKey || e.ctrlKey) return;
      const to = { ArrowDown: from + 1, ArrowUp: from - 1, Home: 0, End: links.length - 1 }[e.key];
      if (typeof to === "number") {
        e.preventDefault();
        links[(to + links.length) % links.length].focus();
      }
    });
    const closeOutside = (e) => {
      if (!nav.contains(e.target)) expandList(false);
    };
    document.addEventListener("click", closeOutside);
    document.addEventListener("focusin", closeOutside);
    const step = (by) => {
      const index = links.findIndex((a) => a.hash === "#" + current);
      links[index + by]?.click();
    };
    previous.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
  }
  function mark(id) {
    current = id;
    const index = links.findIndex((link) => link.hash === "#" + id);
    if (index < 0) return;
    for (const link of links) {
      if (link === links[index]) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    choose.querySelector("span").textContent = index + 1 + " / " + links.length;
    choose.querySelector("b").textContent = titleFor(links[index]);
    previous.disabled = index === 0;
    next.disabled = index === links.length - 1;
  }
  function selectChapter(id) {
    if (!chapters.has(id)) return;
    mark(id);
    for (const [key, chapter] of chapters) {
      chapter.hidden = !full && key !== id;
    }
    body.classList.toggle("chapter-view", !full);
  }
  function reveal(hash, align = false) {
    const target = document.getElementById(hash.slice(1));
    const chapter = target?.closest(".chapter");
    if (!chapter) return;
    const extra = target.closest("details");
    const wasHidden = chapter.hidden || (extra && !extra.open);
    selectChapter(chapter.firstElementChild.id);
    if (extra) extra.open = true;
    // A browser can follow a fragment before we collapse the preceding chapters,
    // or try to find it on Back/Forward while its chapter is hidden.
    if (align || wasHidden) target.scrollIntoView({ block: "start", behavior: "instant" });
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
    enableMenu();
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
    // Respect native scroll restoration on reload and history traversal.
    const navigation = performance.getEntriesByType?.("navigation")[0];
    reveal(location.hash, !navigation || navigation.type === "navigate");
    study.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
      const target = document.getElementById(link.hash.slice(1));
      const section = target?.closest(".chapter");
      if (section) {
        expandList(false);
        selectChapter(section.firstElementChild.id);
        const extra = target.closest("details");
        if (extra) extra.open = true;
      }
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

  // Send the lightweight figures with the page so even a hidden chapter can
  // print immediately. Only offer its original file to a high-density display
  // once the reader is approaching that figure. Zoom always opens the original.
  if (window.devicePixelRatio > 1 && !navigator.connection?.saveData && "IntersectionObserver" in window) {
    const screen = matchMedia("screen");
    const figures = new IntersectionObserver(
      (entries, observer) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !screen.matches) continue;
          target.srcset = target.dataset.srcset;
          observer.unobserve(target);
        }
      },
      { rootMargin: "320px 0px" }
    );
    for (const image of study.querySelectorAll(".research-figure img[data-srcset]")) figures.observe(image);
  }

  const dialog = study.querySelector(".study-dialog");
  if (!dialog?.showModal) return;
  const image = dialog.querySelector("img");
  const frame = image.parentElement;
  const toggle = dialog.querySelector(".toggle-size");
  const figures = [...study.querySelectorAll(".research-figure a")];
  const number = dialog.querySelector(".figure-turn span");
  const sectionLink = dialog.querySelector(".figure-section");
  dialog.querySelector(".figure-turn").hidden = figures.length < 2;
  let cursor = 0,
    pan = null;
  function setScale(actual, anchor) {
    const rect = image.getBoundingClientRect();
    const width = frame.clientWidth;
    const x = anchor ? (anchor.clientX - rect.left) / rect.width : 0.5;
    const y = anchor ? (anchor.clientY - rect.top) / rect.height : 0.5;
    frame.classList.toggle("zoom", actual);
    image.style.width = actual ? Math.max(width, image.naturalWidth) + "px" : "100%";
    image.style.maxHeight = actual ? "none" : "64dvh";
    toggle.textContent = zh ? (actual ? "适应屏幕" : "原始尺寸") : actual ? "Fit to screen" : "Full size";
    toggle.setAttribute("aria-pressed", String(actual));
    frame.scrollTo(actual ? image.clientWidth * x - frame.clientWidth / 2 : 0, actual ? image.clientHeight * y - frame.clientHeight / 2 : 0);
  }
  function displayFigure(index) {
    cursor = (index + figures.length) % figures.length;
    const link = figures[cursor],
      figure = link.closest("figure");
    const section = link.closest(".chapter");
    const target = section && links.find((a) => a.hash === "#" + section.firstElementChild.id);
    if (target) {
      sectionLink.href = "#" + figure.id;
      sectionLink.querySelector("span").textContent = titleFor(target);
    }
    sectionLink.hidden = !target;
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    dialog.querySelector(".figure-file").href = link.href;
    dialog.querySelector("p").textContent = figure.querySelector("figcaption").textContent;
    number.textContent = cursor + 1 + " / " + figures.length;
    if (!dialog.open) dialog.showModal();
    setScale(false);
    dialog.scrollTop = 0;
  }
  toggle.addEventListener("click", () => setScale(!frame.classList.contains("zoom")));
  sectionLink.addEventListener("click", (e) => {
    if (!e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) dialog.close();
  });
  dialog.querySelector(".close-figure").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.querySelector(".figure-back").addEventListener("click", () => displayFigure(cursor - 1));
  dialog.querySelector(".figure-forward").addEventListener("click", () => displayFigure(cursor + 1));
  dialog.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "+" || e.key === "=") setScale(true);
    else if (e.key === "-" || e.key === "0") setScale(false);
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      if (frame === document.activeElement && frame.classList.contains("zoom")) return;
      displayFigure(cursor + (e.key === "ArrowRight" ? 1 : -1));
    } else return;
    e.preventDefault();
  });
  frame.addEventListener("dblclick", (e) => setScale(!frame.classList.contains("zoom"), e));
  frame.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || !frame.classList.contains("zoom") || e.button !== 0) return;
    frame.setPointerCapture(e.pointerId);
    pan = { left: frame.scrollLeft + e.clientX, top: frame.scrollTop + e.clientY };
  });
  frame.addEventListener("pointermove", (e) => {
    if (!pan) return;
    frame.scrollTo(pan.left - e.clientX, pan.top - e.clientY);
  });
  frame.addEventListener("lostpointercapture", () => {
    pan = null;
  });
  for (const [index, link] of figures.entries()) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      displayFigure(index);
    });
  }
})();
