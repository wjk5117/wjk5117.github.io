// Links work without JavaScript. No loop or extra download until someone
// explores a preview, and one step always corresponds to a real figure state.
(() => {
  "use strict";
  const hint = document.querySelector(".demo-hint");
  if (!hint) return;
  hint.hidden = false;
  for (const tile of document.querySelectorAll(".demo-tile")) {
    tile.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight Escape");
    const frame = tile.querySelector(".demo-preview");
    let strip;
    let size = 0;
    let position = null;
    let touch;
    let scrubbed = false;
    const reset = () => {
      position = null;
      frame.classList.remove("previewing");
    };
    function draw() {
      if (!size || position === null) return;
      const index = Math.max(0, Math.min(size - 1, Math.floor(position * size)));
      frame.style.setProperty("--at", index);
      frame.classList.add("previewing");
    }
    function request() {
      if (strip) return;
      strip = new Image();
      strip.alt = "";
      strip.decoding = "async";
      strip.className = "demo-frames";
      strip.addEventListener("load", () => {
        size = Math.round(((strip.naturalWidth / strip.naturalHeight) * 9) / 16);
        frame.style.setProperty("--steps", size);
        frame.append(strip);
        draw();
      });
      strip.addEventListener("error", () => {
        strip = null;
      });
      strip.src = tile.dataset.frames;
    }
    frame.addEventListener("pointerdown", (e) => {
      scrubbed = false;
      if (!e.isPrimary || e.pointerType === "mouse") return;
      touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    frame.addEventListener("pointermove", (e) => {
      if (!e.isPrimary) return;
      if (e.pointerType !== "mouse") {
        if (touch?.id !== e.pointerId) return;
        if (!scrubbed && (Math.abs(touch.x - e.clientX) < 9 || Math.abs(touch.x - e.clientX) < Math.abs(touch.y - e.clientY))) return;
        scrubbed = true;
      } else if (navigator.connection?.saveData) return;
      const r = frame.getBoundingClientRect();
      position = (e.clientX - r.left) / r.width;
      request();
      draw();
    });
    frame.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") reset();
    });
    frame.addEventListener("pointercancel", () => {
      touch = null;
      reset();
    });
    frame.addEventListener("pointerup", () => {
      touch = null;
    });
    frame.addEventListener("click", (e) => {
      if (scrubbed && e.detail > 0) e.preventDefault();
      scrubbed = false;
    });
    tile.addEventListener("keydown", (e) => {
      if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
      if (e.key === "Escape") {
        reset();
        return;
      }
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      e.preventDefault();
      request();
      const step = e.key === "ArrowRight" ? 1 : -1;
      if (position === null || !size) position = step > 0 ? 0 : 0.999;
      else position = (((Math.min(size - 1, Math.floor(position * size)) + step + size) % size) + 0.5) / size;
      draw();
    });
    tile.addEventListener("blur", reset);
  }
})();
