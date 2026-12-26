// The URL identifies the edition. Never redirect based on locale or a previous visit.
(() => {
  const link = document.querySelector(".language-link");
  if (!link) return;
  function update() {
    link.search = window.location.search;
    link.hash = window.location.hash;
    link.dispatchEvent(new Event("edition-link"));
  }
  update();
  window.addEventListener("hashchange", update);
  document.addEventListener("site-url-change", update);
  // Also refresh for links opened from a context menu or in a new tab.
  link.addEventListener("pointerdown", update);
  link.addEventListener("focus", update);
  link.addEventListener("click", update);
})();
