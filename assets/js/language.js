// The URL identifies the edition. Never redirect based on locale or a previous visit.
(() => {
  const link = document.querySelector(".language-link");
  if (!link) return;
  // If a reader scrolled here by hand, switch at the same item. Use real
  // fragment IDs so this also works when opening the other edition in a tab.
  function readingPosition() {
    if (window.scrollY < 100 || document.querySelector(".paper-gallery")) return "";
    const resume = document.querySelector(".resume-index a[aria-current]");
    if (resume) return resume.hash;

    const edge = Math.min(200, innerHeight * 0.3);
    let top = -Infinity;
    let id = "";
    const landmarks = document.querySelectorAll(
      ".home-section, .work-story[id], .observatory-scene, .demo-set, .news-year, .news-item[id], ol.bibliography > li:not(.unloaded), .experiment[id], .study-result, .study-lab, .chapter:not([hidden])"
    );
    for (const item of landmarks) {
      const box = item.getBoundingClientRect();
      if (!box.height || box.top > edge || box.top <= top || box.bottom < 70) continue;
      const anchor =
        item.id || item.getAttribute("aria-labelledby") || item.querySelector("[data-paper]")?.dataset.paper || item.firstElementChild?.id;
      if (!anchor) continue;
      top = box.top;
      id = anchor;
    }
    return id;
  }

  function update(event) {
    link.search = window.location.search;
    // Prefer explicit share links and filter state. If their target is well
    // outside the viewport the reader has moved on to a different section.
    const hash = window.location.hash;
    const target = hash && document.getElementById(hash.slice(1));
    const box = target && (target.closest("ol.bibliography > li") || target).getBoundingClientRect();
    const moved = box && (box.bottom < 0 || box.top > innerHeight || (window.scrollY === 0 && box.top > 200));
    link.hash = event?.currentTarget === link && (!hash || moved) ? readingPosition() : hash;
    link.dispatchEvent(new Event("edition-link"));
  }
  // On small screens a paper's text column is display: contents and has no
  // scroll box. Its list item stays visible in both layouts.
  if (document.querySelector(".home .publications")) {
    const revealSelection = () => {
      const row = document.getElementById(location.hash.slice(1))?.closest("ol.bibliography > li");
      row?.scrollIntoView({ block: "start" });
    };
    window.addEventListener("hashchange", revealSelection);
    if (performance.getEntriesByType("navigation")[0]?.type !== "back_forward") {
      window.addEventListener("load", revealSelection, { once: true });
    }
  }

  update();
  window.addEventListener("hashchange", update);
  document.addEventListener("site-url-change", update);
  // Also refresh for links opened from a context menu or in a new tab.
  link.addEventListener("pointerdown", update);
  link.addEventListener("focus", update);
  link.addEventListener("click", update);
})();
