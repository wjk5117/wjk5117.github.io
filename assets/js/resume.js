// The index is a set of ordinary section links until the script loads.
(() => {
  const root = document.querySelector(".resume");
  if (!root) return;
  const compact = matchMedia("(max-width: 860px)");
  const nav = root.querySelector(".resume-index");
  const toggle = nav.querySelector("button");
  const label = toggle.querySelector("span");
  const prompt = label.textContent;
  const list = nav.querySelector("#resume-links");
  const links = [...list.querySelectorAll("a")];
  const headings = links.map((link) => document.getElementById(link.hash.slice(1)));
  const header = document.querySelector("#navbar");
  let frame,
    active = -1,
    top = 66;
  function expand(open) {
    toggle.setAttribute("aria-expanded", String(open && compact.matches));
    list.hidden = compact.matches && !open;
  }
  function measure() {
    toggle.hidden = !compact.matches;
    top = header.offsetHeight;
    root.style.setProperty("--header-height", top + "px");
    expand(false);
    update();
  }
  function update() {
    frame = null;
    let current = 0;
    const edge = top + (compact.matches ? 89 : 66);
    for (const [i, h] of headings.entries()) {
      if (h.getBoundingClientRect().top <= edge) current = i;
    }
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 8) current = headings.length - 1;
    if (active === current) return;
    active = current;
    for (const [i, a] of links.entries()) {
      if (i === current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
    label.textContent = current === 0 ? prompt : links[current].textContent;
  }
  toggle.addEventListener("click", () => expand(list.hidden));
  list.addEventListener("click", (e) => {
    if (e.target.closest("a")) expand(false);
  });
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) expand(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!nav.contains(e.target)) expand(false);
  });
  nav.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && compact.matches && !list.hidden) {
      expand(false);
      toggle.focus();
    }
  });
  window.addEventListener(
    "scroll",
    () => {
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true }
  );
  if (window.ResizeObserver) new ResizeObserver(measure).observe(header);
  compact.addEventListener("change", measure);
  measure();
})();
