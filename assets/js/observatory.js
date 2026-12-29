// Input, playback, language changes, and accessible readouts for the four scenes.
(() => {
  const zh = document.documentElement.lang === "zh-Hans";
  const say = (english, chinese) => (zh ? chinese : english);
  const { width, height, clamp, cells, discs, pointOnTrack, projection, sample, draw } = ObservatoryPainter;
  const motion = () => document.documentElement.classList.contains("field-playing");
  const sceneList = [...document.querySelectorAll(".observatory-scene")];
  const nav = [...document.querySelectorAll(".observatory-track a")];
  const activeScenes = new Map();
  const saved = history.state?.tour || {};
  const language = document.querySelector(".language-link");
  const pair = document.querySelector(".observatory-compare");
  // The four anchors also work as ordinary sections without JavaScript.
  // In the tour, keep one instrument on screen and retain each visit's settings.
  let current;
  function showScene(id, scroll = false) {
    const target = sceneList.find((item) => item.id === id) || sceneList[0];
    if (current !== target) {
      if (current) activeScenes.get(current.id)?.stop();
      current = target;
      for (const item of sceneList) item.hidden = item !== target;
      for (const link of nav) {
        if (link.hash === "#" + target.id) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      }
      if (!activeScenes.has(target.id)) activeScenes.set(target.id, new Scene(target));
    }
    if (scroll) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  // Keep a return point for a visit to a paper figure, even in browsers
  // that discard the live document on Back. A fresh visit starts empty.
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || !event.target.closest("a[href]")) return;
    for (const [id, scene] of activeScenes) {
      if (scene.g) saved[id] = scene.encode();
    }
    try {
      history.replaceState({ ...history.state, tour: saved }, "");
    } catch {
      // Navigation also works in embedded browsers that restrict history.
    }
  });

  // The visitor can change language after a partial scan or a choice of tag.
  language?.addEventListener("edition-link", () => {
    const url = new URL(language.href);
    url.searchParams.delete("state");
    const scene = current && activeScenes.get(current.id);
    if (scene && current.getBoundingClientRect().top < innerHeight * 0.6) {
      url.hash = current.id;
      if (scene.g && (scene.keyboard || scene.p || scene.mode || scene.mask || scene.evidence.open)) url.searchParams.set("state", scene.encode());
    } else url.hash = "";
    language.href = url.toString();
  });

  class Scene {
    constructor(root) {
      this.root = root;
      this.id = root.id;
      // If the key renderer could not load, keep its poster and sources.
      if (this.id === "dualstrike" && typeof KeyEventScene === "undefined") return;
      this.view = projection(this.id);
      const find = (s) => root.querySelector(s);
      this.canvas = find("canvas");
      this.g = this.canvas.getContext("2d", { alpha: false });
      if (!this.g) return;
      this.range = find("input");
      this.play = find(".stage-play");
      this.label = find(".stage-play span");
      this.startLabel = this.label.textContent;
      this.reset = find(".stage-reset");
      this.choices = [...root.querySelectorAll(".stage-choice button")];
      this.angle = find("select");
      this.error = find(".stage-error");
      this.next = find(".stage-scan-next");
      this.signal = find(".stage-signal");
      this.status = find("output");
      this.screen = find(".stage-screen");
      this.controls = find(".stage-controls");
      this.hint = find(".stage-hint");
      this.loading = find(".stage-loading");
      this.retry = find(".stage-retry");
      this.evidence = find(".stage-evidence");
      this.source = find(".stage-source");
      this.venue = find(".stage-venue");
      this.reported = this.evidence.open = false;
      this.distance = find(".stage-offset");
      this.lift = this.transit = 0;
      this.images = {};
      this.retries = 0;
      this.frame = 0;
      this.last = 0;
      this.playing = false;
      this.visible = false;
      this.time = 0;
      this.mode = 0;
      this.p = 0;
      this.index = 0;
      this.mask = 0;
      this.sweep = 0;
      this.wall = this.id === "maglens";
      this.keyboard = this.id === "dualstrike";
      this.zh = zh;
      this.initialAlt = this.canvas.getAttribute("aria-label");
      const restored = this.restore();
      this.intro = this.keyboard && !restored;
      this.dots = Array.from({ length: this.wall || this.angle ? 9 : 3 }, () => {
        const s = document.createElement("span");
        this.signal.appendChild(s);
        return s;
      });
      // Reserve space before loading the artwork so a deep link cannot
      // move when a preceding scene becomes visible.
      this.controls.hidden = false;
      this.controls.inert = true;
      this.hint.hidden = false;
      this.loading.hidden = true;
      this.listen();
      // Restoring a fragment can put both the pre-scroll and post-scroll
      // records in one delivery. Always use the final visibility record.
      this.observer = new IntersectionObserver((entries) => {
        this.visible = entries[entries.length - 1].isIntersecting;
        if (this.visible) {
          this.last = 0;
          this.preload();
          this.schedule();
        } else this.stop();
      });
      this.observer.observe(this.screen);
      this.loader = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) this.preload();
        },
        { rootMargin: "480px 0px" }
      );
      this.loader.observe(this.screen);
      if (location.hash === "#" + this.id) this.preload();
    }
    preload() {
      if (!this.loader) return;
      this.loader.disconnect();
      this.loader = null;
      this.load();
    }
    async load() {
      this.retry.hidden = this.loading.hidden = true;
      this.hint.hidden = false;
      this.controls.setAttribute("aria-busy", "true");
      try {
        const layers = [...this.root.querySelectorAll(".stage-layer")];
        await Promise.all(
          layers.map((img) => {
            this.images[img.dataset.image] = img;
            if (!img.hasAttribute("src")) img.src = img.dataset.src;
            else if (img.complete && !img.naturalWidth) {
              // WebKit may retain a failed request when given the same URL.
              // Keep successful and pending layers on the original URL.
              const source = new URL(img.dataset.src, document.baseURI);
              source.searchParams.set("retry", String(++this.retries));
              img.src = source.href;
            }
            // decode() can be cancelled on navigation, even for a cached file.
            return img.decode().catch((error) => {
              if (!img.complete || !img.naturalWidth) throw error;
            });
          })
        );
      } catch {
        this.loading.textContent = say("The interactive layers didn’t load.", "暂时无法载入互动场景。");
        this.hint.hidden = true;
        this.retry.hidden = this.loading.hidden = false;
        this.controls.removeAttribute("aria-busy");
        return;
      }
      this.ready = true;
      if (this.intro) {
        this.playing = motion();
        this.p = this.playing ? 0 : 1;
      }
      this.root.querySelector(".stage-still").hidden = true;
      this.controls.inert = false;
      this.controls.removeAttribute("aria-busy");
      for (const el of this.root.querySelectorAll(".stage-view, .stage-hud, .stage-reset")) el.hidden = false;
      this.resize();
      new ResizeObserver(() => this.resize()).observe(this.canvas);
    }
    resize() {
      if (this.root.hidden) return;
      const size = Math.round(clamp(this.canvas.clientWidth * (window.devicePixelRatio || 1), 672, 1440) / 8) * 8;
      if (size !== this.canvas.width) {
        this.canvas.width = size;
        this.canvas.height = (size * height) / width;
      }
      this.compact = this.canvas.clientWidth < 510;
      this.draw();
    }
    encode() {
      return [this.id, this.mode, Math.round(this.p * 1000), this.index, this.mask, this.evidence.open ? "show" : "hide"].join(".");
    }
    restore() {
      const value = saved[this.id] || new URLSearchParams(location.search).get("state");
      if (!value) return;
      const [id, mode, p, index, mask, evidence] = value.split(".");
      if (id !== this.id || ![mode, p, index, mask].every((v) => /^\d{1,4}$/.test(v))) return;
      if (this.choices[mode] || (this.angle && [...this.angle.options].some((o) => o.value === mode))) this.mode = Number(mode);
      this.p = clamp(Number(p) / 1000);
      this.index = clamp(Number(index), 0, 8);
      this.mask = Number(mask) & 511;
      this.evidence.open = evidence === "show";
      this.restoreClosed = evidence === "hide";
      return true;
    }
    // A tour visit should open the result for this trial. Keep transient
    // playback state on the return link, separate from citable figure settings.
    syncProject() {
      const url = new URL(this.source.href);
      url.searchParams.set("tour", this.encode());
      if (this.angle) url.searchParams.set("heading", this.mode);
      if (this.id === "metro") {
        url.searchParams.set("arrow", ["straight", "left", "either"][this.mode]);
        url.searchParams.set("snow", "heavy");
      }
      this.source.href = this.venue.href = url.href;
    }
    listen() {
      for (const link of [this.source, this.venue]) {
        for (const type of ["focus", "pointerdown", "contextmenu", "click"]) {
          link.addEventListener(type, () => this.syncProject());
        }
      }
      this.evidence.addEventListener("toggle", () => this.syncProject());
      this.range.addEventListener("change", () => this.syncProject());
      this.retry.addEventListener("click", () => this.load());
      this.play.addEventListener("click", () => {
        if (this.playing) {
          this.stop();
          return;
        }
        if (this.complete()) this.rewind();
        if (this.wall && this.mask & (1 << cells[this.index])) this.advance();
        this.playing = true;
        this.last = 0;
        this.draw();
        this.schedule();
      });
      this.reset.addEventListener("click", () => {
        this.stop();
        this.rewind();
        if (this.keyboard) this.mode = 0;
        this.reported = this.evidence.open = false;
        this.draw();
      });
      this.range.addEventListener("keydown", (e) => {
        if (this.wall) return;
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 1, ArrowDown: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        this.range.value = Number(this.range.value) + step * (e.shiftKey ? 100 : 25);
        this.range.dispatchEvent(new Event("input", { bubbles: true }));
      });
      this.range.addEventListener("input", () => {
        this.stop();
        if (this.wall) this.scan(+this.range.value);
        else {
          this.p = Number(this.range.value) / 1000;
        }
        this.draw();
      });
      this.next?.addEventListener("click", () => {
        this.stop();
        if (this.complete()) {
          if (pair?.showModal) pair.showModal();
          else this.source.click();
          return;
        }
        const next = Array.from({ length: 9 }, (_, j) => (this.index + j) % 9).find((i) => !(this.mask & (1 << cells[i])));
        this.scan(next);
        this.draw();
      });
      this.choices.forEach((btn, i) =>
        btn.addEventListener("click", () => {
          if (this.keyboard) {
            this.replayKey(i);
            return;
          }
          if (this.mode === i) return;
          if (this.id === "metro") {
            this.stop();
            this.rewind();
          }
          this.mode = i;
          this.draw();
          this.schedule();
        })
      );
      this.angle?.addEventListener("change", () => {
        this.stop();
        this.mode = +this.angle.value;
        this.rewind();
        this.draw();
      });
      // A tap seeks to the corresponding position. A drag preserves the
      // grab offset, including the slow part of the traverse above a tag.
      const move = (event, down = false) => {
        const { left, top, width: w, height: h } = this.canvas.getBoundingClientRect();
        const u = ((event.clientX - left) / w) * width;
        const v = ((event.clientY - top) / h) * height;
        if (this.wall) {
          const x = clamp(Math.round((u - width / 2) / this.view.unit / 20), -1, 1);
          const y = clamp(Math.round((v - height / 2) / (height / 2 - this.view.at(0, 1)[1]) / 20), -1, 1);
          if (this.complete()) {
            if (!down) return;
            this.rewind();
          }
          this.scan(cells.indexOf((y + 1) * 3 + (x + 1)));
        } else if (this.keyboard) {
          this.p = clamp(Math.round((u / width) * 1000) / 1000);
        } else {
          const [a] = this.view.at(0, 1);
          const aim = (u - width / 2) / (a - width / 2);
          if (down) this.offset = Math.abs(aim - this.y) < 1.35 ? aim - this.y : 0;
          const target = aim - this.offset;
          let lo = 0,
            hi = 1;
          for (let i = 0; i < 16; i++) {
            const mid = (hi + lo) / 2;
            if (pointOnTrack(this.id, mid) < target) lo = mid;
            else hi = mid;
          }
          this.p = Math.round((lo + hi) * 500) / 1000;
        }
        this.draw();
      };
      const keyTarget = this.keyboard && KeyEventScene.targets(this.canvas, () => this.mode);
      this.canvas.addEventListener("pointerdown", (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        this.pointer = e.pointerId;
        this.canvas.setPointerCapture(e.pointerId);
        // Defer touch input until it has a direction. Scrolling the page
        // across a canvas must not scan a tile or reposition a vehicle.
        this.pending = this.keyboard || e.pointerType === "touch" ? e : null;
        if (!this.pending) {
          this.stop();
          move(e, true);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (this.pointer !== e.pointerId) return;
        if (this.pending) {
          const dx = Math.abs(e.clientX - this.pending.clientX);
          const dy = Math.abs(e.clientY - this.pending.clientY);
          if (dx < 6 || dy > dx) return;
          this.stop();
          move(this.pending, true);
          this.pending = null;
        }
        move(e);
      });
      // A horizontal fling can swallow the next tap in Chromium. Consume
      // only a confirmed one-finger scrub. Vertical scroll and zoom stay native.
      this.canvas.addEventListener(
        "touchmove",
        (e) => {
          if (this.pointer != null && !this.pending && e.touches.length === 1 && e.cancelable) e.preventDefault();
        },
        { passive: false }
      );
      this.canvas.addEventListener("pointerup", (e) => {
        if (this.pointer !== e.pointerId || !this.pending) return;
        if (Math.hypot(e.clientX - this.pending.clientX, e.clientY - this.pending.clientY) < 9) {
          if (this.keyboard) {
            const target = keyTarget(e);
            this.replayKey(target ?? this.mode, target === this.mode && this.complete());
            return;
          }
          this.stop();
          move(e, true);
        }
      });
      this.canvas.addEventListener("lostpointercapture", () => {
        this.pointer = null;
        this.pending = null;
      });
      document.addEventListener("field-motion-change", () => {
        if (!motion()) {
          this.stop();
          this.draw();
        }
        this.schedule();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) this.stop();
        else this.schedule();
      });
    }
    replayKey(mode, clearStill = false) {
      this.mode = mode;
      this.p = motion() || clearStill ? 0 : 1;
      this.playing = motion();
      this.last = 0;
      this.draw();
    }
    rewind() {
      this.p = this.sweep = this.mask = this.index = this.lift = this.transit = 0;
    }
    advance() {
      this.previous = this.index;
      do {
        this.index = (this.index + 1) % 9;
      } while (this.mask & (1 << cells[this.index]));
      this.transit = 1;
    }
    scan(index) {
      this.index = index;
      this.mask |= 1 << cells[index];
      this.sweep = this.transit = 0;
      if (this.complete() && motion()) this.lift = 1;
    }
    complete() {
      return this.wall ? this.mask === 511 : this.p >= 1;
    }
    stop() {
      if (this.playing) {
        this.playing = false;
        this.draw();
      }
    }
    schedule() {
      if (this.frame || !this.visible || !this.ready || document.hidden) return;
      this.frame = requestAnimationFrame((now) => this.run(now));
    }
    run(now) {
      this.frame = 0;
      if (!this.visible || document.hidden) return;
      const ambient = motion();
      const moving = this.playing || this.lift > 0;
      if (!moving && (this.keyboard || !ambient || (this.wall && this.complete()))) return;
      const dt = this.last ? Math.min(100, now - this.last) : 0;
      if (this.last && dt < (moving ? 29 : 62)) {
        this.schedule();
        return;
      }
      this.last = now;
      this.time += dt / 1000;
      if (this.lift) this.lift = Math.max(0, this.lift - dt / 360);
      if (this.playing) {
        if (this.wall) {
          if (this.transit > 0) this.transit = Math.max(0, this.transit - dt / 290);
          else this.sweep += dt / 770;
          if (this.sweep >= 1) {
            this.scan(this.index);
            if (!this.complete()) this.advance();
          }
        } else if (this.keyboard) {
          this.p = clamp(this.p + dt / KeyEventScene.duration);
        } else {
          this.p = clamp(this.p + dt / 6400);
        }
        if (this.complete()) this.playing = false;
      }
      this.draw();
      this.schedule();
    }
    read() {
      let text;
      if (this.wall) {
        const count = this.detected.filter(Boolean).length;
        text = this.complete() ? say("3 bars revealed", "发现 3 根钢筋") : say(count + " / 9 scans", "已扫 " + count + " / 9 处");
        this.next.textContent = this.complete() ? say("Scan plan", "扫描布局") : say("Next spot", "下一处");
      } else if (this.id === "metro") {
        const tag = this.choices[this.mode];
        const count = this.detected.filter(Boolean).length;
        const code = tag.dataset.poles;
        for (let i = 0; i < 3; i++) this.dots[i].textContent = this.detected[i] ? code[i] : "·";
        text = count === 3 ? tag.querySelector("span").textContent : say(count + " / 3 magnets", count + " / 3 块磁铁");
      } else if (this.angle) {
        if (this.angle.value !== String(this.mode)) this.angle.value = String(this.mode);
        const degrees = this.angle.selectedOptions[0].dataset.error + "°";
        if (this.error.textContent !== degrees) this.error.textContent = degrees;
        this.dots.forEach((el, i) => el.classList.toggle("empty", !discs.some(([x, y]) => 4 + x - y * 3 === i)));
        const count = this.detected.filter(Boolean).length;
        this.distance.hidden = count < 5;
        // Fig. 18a. Array center relative to the tag along the path, not
        // a measured position error. Sensor pitch is 2 cm in this setup.
        if (count === 5) this.distance.textContent = "+" + ((2 * this.y) / 0.294).toFixed(1) + " cm";
        text = count === 5 ? say("Located · ", "已定位 · ") + this.mode + "°" : say(count + " / 5 magnets", count + " / 5 块磁铁");
      } else {
        const cap = this.down > 0.42 ? say("Key pressed", "按下 K 键") : this.injection ? say("No press", "键帽未动") : say("Key up", "键帽抬起");
        const result = this.received ? say("K received", "收到 K") : this.sensed ? say("Detected", "传感器响应") : say("No input", "无输入");
        text = cap + " · " + result;
      }
      // Reveal the paper's finding after the observation, or on request
      // via the native disclosure. Preserve a manual close on subsequent frames.
      const observed = this.keyboard ? this.injection && this.received : this.detected.every(Boolean);
      if (observed && !this.reported) {
        this.reported = true;
        if (!this.restoreClosed) this.evidence.open = true;
      }
      this.restoreClosed = false;
      // Take the visitor straight to the matching trial on the detailed page.
      if (this.trial !== this.mode || this.observed !== observed) {
        this.trial = this.mode;
        if (this.keyboard) this.canvas.setAttribute("aria-label", KeyEventScene.description(this.mode, zh, this.initialAlt));
        this.syncProject();
      }
      if (this.observed !== observed) {
        this.observed = observed;
        this.root.classList.toggle("is-observed", observed);
      }
      this.dots.forEach((el, i) => {
        const index = this.angle ? discs.findIndex(([x, y]) => 4 + x - y * 3 === i) : i;
        el.classList.toggle("read", Boolean(this.detected[index]));
      });
      if (this.status.textContent !== text) this.status.textContent = text;
      this.choices.forEach((button, i) => button.setAttribute("aria-pressed", String(this.mode === i)));
      const value = this.wall ? this.index : Math.round(this.p * 1000);
      this.range.value = String(value);
      this.range.style.setProperty("--played", (value * 100) / Number(this.range.max) + "%");
      const distance = this.distance && !this.distance.hidden ? " · " + this.distance.textContent : "";
      this.range.setAttribute(
        "aria-valuetext",
        (this.wall ? say("Spot " + (value + 1), "位置 " + (value + 1)) : Math.round(value / 10) + "%") + " · " + text + distance
      );
      const action = this.playing ? "pause" : this.complete() ? "again" : "play";
      if (this.action !== action) {
        this.action = action;
        this.play.querySelector("path").setAttribute("d", this.playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 4v16l13-8z");
        this.label.textContent = this.playing ? say("Pause", "暂停") : this.complete() ? say("Replay", "重播") : this.startLabel;
      }
    }
    draw() {
      if (!this.ready) return;
      // Don't rewrite selects, range values or live regions on idle frames.
      const signature = [this.p, this.mode, this.index, this.mask, this.playing].join(":");
      if (signature !== this.signature) {
        this.signature = signature;
        Object.assign(this, sample(this));
        this.read();
      }
      draw(this.g, this);
      this.schedule();
    }
  }

  showScene(location.hash.slice(1));
  addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (id !== "field") showScene(id, Boolean(id));
  });
  pair?.querySelector("button").addEventListener("click", () => pair.close());
  const dialog = document.querySelector(".observatory-film");
  if (dialog?.showModal) {
    const video = dialog.querySelector("video");
    for (const link of document.querySelectorAll(".stage-film")) {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.altKey || e.shiftKey || e.ctrlKey) return;
        e.preventDefault();
        const scene = link.closest(".observatory-scene");
        activeScenes.get(scene.id).stop();
        dialog.querySelector("#film-name").textContent = link.dataset.project + " · " + link.textContent.trim();
        video.src = link.href;
        dialog.showModal();
        video.play().catch(() => {});
      });
    }
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => video.pause());
  }
  for (const popup of [pair, dialog]) {
    popup?.addEventListener("click", (event) => {
      if (event.target !== popup) return;
      const r = popup.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) popup.close();
    });
    popup?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => popup.close()));
  }
})();
