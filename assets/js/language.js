// The URL identifies the edition. Never redirect based on locale or a previous visit.
(() => {
  const link = document.querySelector(".language-link");
  if (!link) return;
  function update() {
    link.search = window.location.search;
    link.hash = window.location.hash;
  }
  update();
  window.addEventListener("hashchange", update);
  link.addEventListener("click", update);
})();
