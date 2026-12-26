// Share the same muted, in-view playback on the homepage and Projects.
(() => {
  const clips = [...document.querySelectorAll(".project-scene .scene-clip")];
  const visible = new Set();

  function shouldRun(clip) {
    return (
      document.documentElement.classList.contains("field-playing") && !document.documentElement.classList.contains("plate-open") && visible.has(clip)
    );
  }

  function update(clip) {
    const run = shouldRun(clip);
    if (!run) {
      clip.pause();
      return;
    }
    if (!clip.hasAttribute("src")) {
      clip.muted = true;
      clip.src = clip.dataset.src;
    }
    if (clip.paused) {
      clip.play().catch(() => {
        // If the browser blocks playback, keep the original still and link.
        if (clip.paused && shouldRun(clip)) clip.classList.remove("clip-ready");
      });
    }
  }

  for (const clip of clips) {
    clip.addEventListener("playing", () => {
      if (shouldRun(clip)) clip.classList.add("clip-ready");
      else clip.pause();
    });
    clip.addEventListener("error", () => clip.classList.remove("clip-ready"));
  }
  function updateAll() {
    clips.forEach(update);
  }
  document.addEventListener("plate-change", updateAll);
  document.addEventListener("field-motion-change", updateAll);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
        update(entry.target);
      }
    });
    clips.forEach((el) => observer.observe(el));
  } else {
    clips.forEach((el) => visible.add(el));
  }
  updateAll();
})();
