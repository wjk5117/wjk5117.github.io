// Reading progress is relative to the visible article. Changing a chapter,
// opening an abstract or waiting for a photo can all change its length.
(() => {
  const indicator = document.getElementById("progress");
  const nav = document.getElementById("navbar");
  if (!nav || !indicator) return;
  indicator.setAttribute("aria-label", document.documentElement.lang === "zh-Hans" ? "阅读进度" : "Reading progress");
  let frame;
  function update() {
    frame = 0;
    indicator.max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    indicator.value = Math.max(0, window.scrollY);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function measure() {
    indicator.style.top = nav.offsetHeight + "px";
    schedule();
  }
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(nav);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  measure();
})();
