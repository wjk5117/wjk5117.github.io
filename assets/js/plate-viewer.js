// Shared figure viewer for the bibliography and project pages. Its links still
// open the source images on browsers without dialog or JavaScript support.
(() => {
  "use strict";
  const dialog = document.querySelector(".plate-viewer");
  const links = Array.from(document.querySelectorAll(".plate-launch"));
  if (!dialog?.showModal || !links.length) return;
  const q = (s) => dialog.querySelector(s);
  const action = (name) => q('[data-act="' + name + '"]');
  const zh = document.documentElement.lang === "zh-Hans";
  const tr = (en, cn) => (zh ? cn : en);
  const stage = q(".plate-stage"),
    photo = q(".plate-stage img"),
    canvas = q("canvas"),
    pieces = q(".plate-pieces"),
    guides = q(".plate-guides");
  const hint = q("#plate-hint"),
    description = q(".plate-caption"),
    original = q(".plate-original");
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  let group,
    link,
    notes,
    renderer,
    request,
    controller,
    transition,
    activePart = 0,
    apart = false,
    source = false;
  let pose, unpack, floor, animation, scheduled;
  let imageView = { zoom: 1, pan: [0, 0] };
  const pointers = new Map();
  const feedback = q(".plate-foot span");
  const shareInput = q(".plate-url");
  let notice;
  let launchedFromLink = false;
  let limited = false;
  let tap;
  const narrow = matchMedia("(max-width: 405px)");
  const fine = matchMedia("(pointer: fine)");
  const isLive = () => renderer && !source;
  const canInspect = () => !source && !request && !limited;
  const chosen = () => notes.querySelector('[data-piece="' + activePart + '"]');
  const note = (cls) => notes.querySelector(".plate-" + cls).textContent.trim();
  const status = (btn, state) => btn.setAttribute("aria-pressed", String(state));

  // Link to a stable part preset, not to a device-dependent zoom or pointer location.
  function viewUrl() {
    const u = new URL(link.href);
    if (source) u.searchParams.set("figure", "paper");
    else if (canInspect()) {
      if (activePart) u.searchParams.set("part", activePart);
      if (apart) u.searchParams.set("layers", "split");
    }
    return u.href;
  }
  function clearNotice() {
    clearTimeout(notice);
    feedback.hidden = shareInput.hidden = true;
    feedback.textContent = "";
  }
  async function copyView() {
    clearNotice();
    const url = viewUrl();
    const selectedLink = link;
    try {
      await navigator.clipboard.writeText(url);
      if (!dialog.open || link !== selectedLink) return;
      feedback.hidden = false;
      feedback.textContent = tr("Link copied", "已复制链接");
      notice = setTimeout(clearNotice, 2200);
    } catch {
      if (!dialog.open || link !== selectedLink) return;
      shareInput.value = url;
      shareInput.hidden = false;
      shareInput.focus();
      shareInput.select();
    }
  }
  function resetImage() {
    imageView = { zoom: 1, pan: [0, 0] };
    photo.style.transform = "";
  }
  // Use exactly the live model's camera presets on devices without WebGL.
  // The overview uses the studio still. A detail is fetched only on demand.
  function illustration() {
    if (!activePart && !apart) return link.dataset.still;
    const file = link.dataset.views + "-" + activePart + (apart ? "-split" : "") + ".webp";
    const url = new URL(file, location.href);
    const revision = new URL(link.dataset.geometry, location.href).search;
    url.search = revision + new URL(dialog.dataset.engine, location.href).search.slice(1);
    return url.href;
  }
  function originalMode(show) {
    source = show;
    pointers.clear();
    tap = null;
    resetImage();
    cancelAnimationFrame(animation);
    if (transition) pose = transition;
    transition = null;
    status(action("model"), !source);
    status(action("source"), source);
    dialog.classList.toggle("plate-source", source);
    const path = source ? link.dataset.figure : renderer || request ? link.dataset.thumb : illustration();
    photo.alt = source ? note("figure") : activePart ? chosen().firstElementChild.textContent + " · " + note("scene") : note("scene");
    photo.src = original.href = path;
    refresh();
    if (isLive()) paint();
  }
  // Points and labels share the camera's 3:2 frame, including letterboxing.
  // Suppress them during navigation so a leader never points at a moving part.
  function buildGuides() {
    const ns = "http://www.w3.org/2000/svg";
    guides.replaceChildren();
    for (const [id, x, y, ...targets] of JSON.parse(link.dataset.guides)) {
      const item = notes.querySelector('[data-piece="' + id + '"]');
      const lines = document.createElementNS(ns, "svg");
      lines.setAttribute("viewBox", "0 0 600 400");
      lines.setAttribute("aria-hidden", "true");
      for (let i = 0; i < targets.length; i += 2) {
        const tx = targets[i] * 6,
          ty = targets[i + 1] * 4;
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", "M" + x * 6 + " " + y * 4 + " L" + tx + " " + ty);
        const dot = document.createElementNS(ns, "circle");
        dot.setAttribute("cx", tx);
        dot.setAttribute("cy", ty);
        dot.setAttribute("r", 3.8);
        lines.append(path, dot);
      }
      const guide = document.createElement("button");
      guide.type = "button";
      guide.dataset.guide = id;
      guide.style.left = x + "%";
      guide.style.top = y + "%";
      guide.textContent = item.firstElementChild.textContent;
      guides.append(lines, guide);
    }
  }
  function syncGuides() {
    let visible = canInspect() && !activePart && !apart;
    if (visible && isLive()) {
      const { azimuth, elevation, target } = renderer.camera;
      const near = (n) => Math.abs(n) < 0.001;
      visible =
        near(Math.sin(((pose.azimuth - azimuth) * Math.PI) / 360)) &&
        near(pose.elevation - elevation) &&
        near(pose.zoom - 1) &&
        near(pose.spread) &&
        pose.pan.every(near) &&
        pose.center.every((v, i) => near(v - target[i]));
    } else visible = visible && imageView.zoom === 1 && photo.complete && photo.naturalWidth > 0;
    guides.hidden = !visible;
    if (visible) guides.style.width = Math.min(stage.clientWidth, 1.5 * stage.clientHeight) + "px";
  }
  function refresh() {
    clearNotice();
    const live = !!isLive();
    const diagram = link.hasAttribute("data-diagram");
    canvas.hidden = !live;
    photo.hidden = live;
    pieces.hidden = action("separate").hidden = !canInspect();
    action("left").hidden = action("right").hidden = !live;
    original.hidden = live || (request && !source);
    original.querySelector("span").textContent = source ? tr("Open full image", "查看原图") : tr("Open illustration", "查看示意图");
    q(".plate-wait").hidden = source || !request;
    if (canInspect()) {
      for (const button of pieces.children) status(button, Number(button.dataset.piece) === activePart);
      action("separate").querySelector("span").textContent = apart ? tr("Reassemble", "还原模型") : tr("Separate layers", "分层查看");
      status(action("separate"), apart);
    }
    const part = canInspect() && activePart ? chosen() : null;
    description.textContent = source ? note("figure") : part ? part.lastElementChild.textContent : note("lead");
    const credit = q(".plate-credit");
    credit.textContent = source
      ? (diagram ? tr("Route illustration", "路线示意图") : tr("Research figure", "研究配图")) + " · " + link.dataset.venue
      : tr("Not to scale", "非等比例示意");
    if (!source) {
      const ref = notes.querySelector(".plate-reference").cloneNode(true);
      const icon = document.createElement("i");
      icon.className = "ti ti-arrow-up-right";
      icon.setAttribute("aria-hidden", "true");
      ref.append(icon);
      credit.append(" · ", ref);
    }
    const modelLabel = renderer || request ? tr("3D model", "三维模型") : tr("Model views", "模型图");
    action("model").querySelector("span").textContent = modelLabel;
    action("source").querySelector("span").textContent = diagram ? tr("Route map", "路线图") : tr("Figure", "原图");
    if (live) {
      const verb = fine.matches ? "click" : "tap";
      hint.textContent = narrow.matches
        ? tr("Drag or " + verb + " a part", "拖动旋转，点选部件")
        : tr("Drag to rotate · " + (fine.matches ? "Click" : "Tap") + " a part", "拖动旋转 · 点选部件查看细节");
    } else if (request && !source) {
      hint.textContent = tr("Loading model…", "模型加载中…");
    } else {
      hint.textContent = tr(fine.matches ? "Double-click to zoom" : "Double-tap to zoom", "双击放大");
    }
    stage.classList.toggle("live", live);
    updateZoom();
  }
  function defaults() {
    const cam = renderer.camera;
    return { azimuth: cam.azimuth, elevation: cam.elevation, zoom: 1, center: cam.target, pan: [0, 0], spread: 0 };
  }
  function paint(fast = false) {
    if (!isLive() || !dialog.open) return;
    const offsets = [0, 0, 0, ...unpack.flat().map((x) => pose.spread * x)];
    renderer.draw({ ...pose, offsets, floor, focus: activePart, fast });
  }
  function schedule() {
    if (!scheduled)
      scheduled = requestAnimationFrame(() => {
        scheduled = null;
        paint(pointers.size > 0);
      });
  }
  function targetView() {
    const next = defaults();
    next.spread = Number(apart);
    if (activePart) {
      const view = chosen().dataset.view.split(",").map(Number);
      [next.azimuth, next.elevation, next.zoom, ...next.center] = view;
      if (apart) {
        // Keep some of the mounting context in frame when a part moves away.
        next.center = next.center.map((v, i) => v + unpack[activePart - 1][i]);
        if (next.zoom > 1) next.zoom = Math.max(1, next.zoom * 0.86);
      }
    } else if (apart) {
      const top = Math.max(...unpack.map((v) => v[2]));
      next.center = [...next.center];
      next.center[2] += top * 0.475;
      next.zoom = 0.91;
    }
    return next;
  }
  function choose(id) {
    if (!canInspect() || id < 0 || id > 3 || (!id && !activePart)) return;
    activePart = id === activePart ? 0 : id;
    go();
  }
  function stop() {
    cancelAnimationFrame(animation);
    if (transition) pose.spread = transition.spread;
    transition = null;
  }
  function go() {
    if (!isLive()) return originalMode(false);
    stop();
    const from = pose,
      to = targetView();
    refresh();
    if (!document.documentElement.classList.contains("field-playing")) {
      pose = to;
      schedule();
      updateZoom();
      return;
    }
    const distance = (to.azimuth - from.azimuth) % 360;
    to.azimuth = from.azimuth + (distance > 180 ? distance - 360 : distance < -180 ? distance + 360 : distance);
    const start = performance.now();
    transition = to;
    function frame(now) {
      const f = clamp((now - start) / 520, 0, 1),
        t = f * f * (3 - 2 * f);
      pose = {};
      for (const k of ["azimuth", "elevation", "zoom", "spread"]) pose[k] = lerp(from[k], to[k], t);
      for (const k of ["pan", "center"]) pose[k] = to[k].map((v, i) => lerp(from[k][i], v, t));
      paint(f < 1);
      if (f < 1) animation = requestAnimationFrame(frame);
      else {
        transition = null;
        updateZoom();
      }
    }
    animation = requestAnimationFrame(frame);
  }
  function updateZoom() {
    const zoom = isLive() ? pose.zoom : imageView.zoom;
    action("minus").disabled = zoom <= (isLive() ? 0.66 : 1) + 0.001;
    action("plus").disabled = zoom >= (isLive() ? 3.8 : 5) - 0.001;
    stage.classList.toggle("zoomed", zoom > 1.01);
    syncGuides();
  }
  function imagePan(dx = 0, dy = 0) {
    if (!photo.naturalWidth || !photo.naturalHeight) return;
    const { zoom, pan } = imageView;
    const w = stage.clientWidth,
      h = stage.clientHeight;
    const scale = Math.min(w / photo.naturalWidth, h / photo.naturalHeight);
    const maxX = Math.max(0, (photo.naturalWidth * scale * zoom - w) / 2);
    const maxY = Math.max(0, (photo.naturalHeight * scale * zoom - h) / 2);
    pan[0] = clamp(pan[0] + dx, -maxX, maxX);
    pan[1] = clamp(pan[1] + dy, -maxY, maxY);
    photo.style.transform = "translate(" + pan[0] + "px," + pan[1] + "px) scale(" + zoom + ")";
  }
  function zoom(factor, anchor) {
    stop();
    const v = isLive() ? pose : imageView;
    const prev = v.zoom;
    v.zoom = clamp(prev * factor, isLive() ? 0.66 : 1, isLive() ? 3.8 : 5);
    const [x, y] = anchor || [0, 0],
      ratio = v.zoom / prev;
    if (isLive()) {
      v.pan[0] = clamp((v.pan[0] - x) * ratio + x, -1.65, 1.65);
      v.pan[1] = clamp((v.pan[1] - y) * ratio + y, -1.65, 1.65);
      schedule();
    } else {
      const [dx, dy] = v.pan;
      imagePan((ratio - 1) * (dx - x * stage.clientWidth), (ratio - 1) * (dy - y * stage.clientHeight));
    }
    updateZoom();
  }
  function orient(az, el = 0) {
    if (!isLive()) return;
    stop();
    pose.azimuth += az;
    pose.elevation = clamp(pose.elevation + el, 5, 88.9);
    syncGuides();
    schedule();
  }
  function plain() {
    dispose();
    if (source) refresh();
    else originalMode(false);
  }
  async function open(item, showFigure = false, preset = null) {
    dispose();
    link = item;
    notes = item.parentElement.querySelector(".plate-notes");
    group = links.filter((a) => !a.closest(".unloaded"));
    activePart = 0;
    apart = false;
    limited = false;
    floor = link.dataset.floor.match(/../g).map((s) => parseInt(s, 16) / 255);
    unpack = JSON.parse(link.dataset.unpack);
    controller = new AbortController();
    const { signal } = controller;
    request = true;
    q("#plate-title").textContent = note("name");
    q(".plate-venue").textContent = item.dataset.venue;
    q(".plate-turn").hidden = group.length < 2;
    q(".plate-turn span").textContent = group.indexOf(item) + 1 + " / " + group.length;
    const related = q(".plate-related");
    related.replaceChildren();
    for (const anchor of notes.querySelectorAll("a:not(.plate-reference)")) {
      const a = anchor.cloneNode(true);
      const arrow = document.createElement("i");
      arrow.className = "ti ti-arrow-up-right";
      arrow.setAttribute("aria-hidden", "true");
      a.append(arrow);
      related.append(a);
    }
    buildGuides();
    pieces.replaceChildren();
    for (const [i, node] of [...notes.querySelectorAll("[data-piece]")].entries()) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.piece = node.dataset.piece;
      const index = document.createElement("span");
      index.textContent = "0" + (i + 1);
      const arrow = document.createElement("i");
      arrow.className = "ti ti-focus-2";
      arrow.setAttribute("aria-hidden", "true");
      b.append(index, node.firstElementChild.textContent, arrow);
      pieces.append(b);
    }
    if (preset && !showFigure) {
      const id = Number(preset.get("part"));
      activePart = [...pieces.children].some((b) => Number(b.dataset.piece) === id) ? id : 0;
      apart = preset.get("layers") === "split";
    }
    stage.style.removeProperty("--source-aspect");
    canvas.setAttribute("aria-label", note("scene"));
    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add("plate-open");
      document.dispatchEvent(new Event("plate-change"));
    }
    dialog.scrollTop = 0;
    originalMode(showFigure);
    try {
      const { createRenderer } = await import(dialog.dataset.engine);
      if (signal.aborted) return;
      const draw = await createRenderer(canvas, item.dataset.geometry, signal);
      if (signal.aborted) return;
      renderer = draw;
      request = null;
      pose = targetView();
      refresh();
      paint();
    } catch (err) {
      if (!signal.aborted) plain();
    }
  }
  function dispose() {
    controller?.abort();
    request = null;
    stop();
    cancelAnimationFrame(scheduled);
    scheduled = null;
    renderer = null;
    pointers.clear();
    tap = null;
  }
  function turn(direction) {
    if (group.length < 2) return;
    const next = group[(group.indexOf(link) + direction + group.length) % group.length];
    if (history.state?.plateView) saveEntry(next, "replaceState");
    open(next, source);
  }

  // One history entry per visit to the viewer. Stepping through the models
  // updates that entry, so Back always returns to the underlying list.
  function saveEntry(item, method) {
    try {
      history[method]({ ...history.state, plateView: item.dataset.plate }, "");
    } catch {
      // The viewer still works in a sandbox that blocks history updates.
    }
  }
  function restoreEntry() {
    const item = links.find((a) => a.dataset.plate === history.state?.plateView);
    if (item) open(item);
    else if (dialog.open && !launchedFromLink) dialog.close();
  }
  window.addEventListener("popstate", restoreEntry);
  for (const a of links) {
    // Keep the static image as the no-script fallback. Opening a new tab
    // from a 3D badge should go to the model with its legend and paper.
    a.dataset.figure = a.href;
    const url = new URL(a.parentElement.querySelector(".plate-paper-link").href);
    url.hash = "";
    url.searchParams.set("view", "gallery");
    url.searchParams.set("model", a.dataset.plate);
    a.href = url.href;
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      saveEntry(a, "pushState");
      open(a);
    });
  }
  for (const b of dialog.querySelectorAll("button[aria-label]")) b.title = b.getAttribute("aria-label");
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) return dialog.close();
    const destination = e.target.closest(".plate-related a");
    if (destination && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      // Replace the temporary entry with the requested page. A later Back
      // returns to the list, without reopening the viewer.
      if (history.state?.plateView) {
        history.replaceState(null, "");
        e.preventDefault();
        location.replace(destination.href);
      }
      dialog.close();
      return;
    }
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.guide && canInspect()) {
      const piece = pieces.querySelector('[data-piece="' + b.dataset.guide + '"]');
      piece.focus({ preventScroll: true });
      choose(Number(b.dataset.guide));
      return;
    }
    if (b.dataset.piece && canInspect()) {
      choose(Number(b.dataset.piece));
      return;
    }
    switch (b.dataset.act) {
      case "share":
        copyView();
        break;
      case "model":
        originalMode(false);
        break;
      case "source":
        originalMode(true);
        break;
      case "close":
        dialog.close();
        break;
      case "previous":
        turn(-1);
        break;
      case "next":
        turn(1);
        break;
      case "reset":
        if (canInspect()) {
          activePart = 0;
          apart = false;
          go();
        } else {
          resetImage();
          updateZoom();
        }
        break;
      case "left":
        orient(-25);
        break;
      case "right":
        orient(25);
        break;
      case "plus":
        zoom(1.28);
        break;
      case "minus":
        zoom(1 / 1.28);
        break;
      case "separate":
        apart = !apart;
        go();
        break;
    }
  });
  dialog.addEventListener("close", () => {
    dispose();
    document.documentElement.classList.remove("plate-open");
    document.dispatchEvent(new Event("plate-change"));
    photo.removeAttribute("src");
    clearNotice();
    if (history.state?.plateView) history.back();
    if (launchedFromLink) {
      const url = new URL(location.href);
      for (const key of ["model", "part", "layers", "figure"]) url.searchParams.delete(key);
      history.replaceState(history.state, "", url);
      document.dispatchEvent(new Event("site-url-change"));
      launchedFromLink = false;
      if (!location.hash) {
        link.scrollIntoView({ block: "center" });
        link.focus({ preventScroll: true });
      }
    }
  });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (dialog.open) plain();
  });
  function point(e) {
    const r = stage.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
  }
  function distance() {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || pointers.size > 1 || e.target.closest("button")) return;
    tap = pointers.size || !isLive() ? null : { id: e.pointerId, x: e.clientX, y: e.clientY };
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  stage.addEventListener("pointermove", (e) => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    if (tap) {
      const tolerance = e.pointerType === "touch" ? 8 : 4;
      if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < tolerance) return;
      tap = null;
    }
    const start = pointers.size === 2 ? distance() : 0;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (start) {
      const [a, b] = pointers.values();
      zoom(distance() / start, point({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }));
      return;
    }
    const dx = e.clientX - old[0],
      dy = e.clientY - old[1];
    if (isLive()) orient((-dx * 210) / stage.clientWidth, (dy * 125) / stage.clientHeight);
    else imagePan(dx, dy);
  });
  function release(e) {
    if (tap?.id === e.pointerId) {
      if (isLive() && e.type === "pointerup") {
        const [x, y] = point(e);
        choose(renderer.pick(x + 0.5, y + 0.5));
      }
      tap = null;
    }
    pointers.delete(e.pointerId);
    if (!pointers.size) schedule();
  }
  for (const name of ["pointerup", "lostpointercapture", "pointercancel"]) stage.addEventListener(name, release);
  stage.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey || !e.deltaY) return;
      e.preventDefault();
      zoom(Math.exp(clamp(-e.deltaY * 0.0016, -0.25, 0.25)), point(e));
    },
    { passive: false }
  );
  stage.addEventListener("dblclick", (e) => {
    if (e.target.closest("button")) return;
    if (isLive()) action("reset").click();
    else if (imageView.zoom > 1) {
      resetImage();
      updateZoom();
    } else zoom(2.25, point(e));
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (e.key === "+" || e.key === "=") zoom(1.28);
    else if (e.key === "-") zoom(1 / 1.28);
    else if (e.key === "0") action("reset").click();
    else if (Object.hasOwn(dirs, e.key)) {
      const [x, y] = dirs[e.key];
      if ((stage !== document.activeElement || e.shiftKey) && x) turn(x);
      else if (isLive()) orient(x * 15, y * 10);
      else imagePan(-x * 42, y * 42);
    } else return;
    e.preventDefault();
  });
  for (const query of [narrow, fine])
    query.addEventListener("change", () => {
      if (dialog.open) refresh();
    });
  photo.addEventListener("load", () => {
    if (!isLive() && dialog.open) {
      if (source && photo.naturalHeight) stage.style.setProperty("--source-aspect", photo.naturalWidth / photo.naturalHeight);
      imagePan();
      syncGuides();
    }
  });
  photo.addEventListener("error", () => {
    if (!dialog.open || source || request || renderer) return;
    // Lose a single detail gracefully when the network drops.
    if (activePart || apart) {
      activePart = 0;
      apart = false;
      limited = true;
      originalMode(false);
    } else if (photo.getAttribute("src") === link.dataset.still) {
      photo.src = original.href = link.dataset.thumb;
    }
  });
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      if (!dialog.open) return;
      if (isLive()) schedule();
      else if (photo.naturalWidth) imagePan();
      syncGuides();
    }).observe(stage);
  const preset = new URL(location.href).searchParams;
  const shared = links.find((a) => a.dataset.plate === preset.get("model"));
  if (shared) {
    launchedFromLink = true;
    open(shared, preset.get("figure") === "paper", preset);
  } else if (history.state?.plateView) restoreEntry();
})();
