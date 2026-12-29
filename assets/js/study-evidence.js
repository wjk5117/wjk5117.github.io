// The main figure belongs to the paper. Its original anchor still names the
// experiment. The optional tour token only tells us where to resume a visit.
(() => {
  const root = document.querySelector(".experiment");
  if (!root) return;
  const study = root.closest(".research-study");
  const views = root.querySelector(".ex-views");
  const [results, model, tour] = views.querySelectorAll("button");
  const route = root.querySelector(".result-route");
  const back = route.querySelector(".result-back");
  const state = new URLSearchParams(location.search).get("tour");
  if (state?.startsWith(study.dataset.project + ".") && /^[a-z]+(?:\.\d{1,4}){4}\.(show|hide)$/.test(state)) {
    back.search = new URLSearchParams({ state });
    route.hidden = false;
    root.dataset.tour = state;
  }

  let current;
  const idFor = (button) => (button === model ? root.id : button.getAttribute("aria-controls"));
  function show(tab) {
    current = tab;
    // The labelled clip remains usable on browsers without a canvas or if a
    // layer is unavailable. Never hide the measured figure on a normal visit.
    const visible = tab === model && model.hidden ? tour : tab;
    for (const button of views.children) {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      panel.hidden = button !== visible;
      button.setAttribute("aria-pressed", String(button === visible));
    }
    root.dataset.view = idFor(visible);
    root.dispatchEvent(new Event("study-view"));
  }
  function selectAnchor(id) {
    const tab = [...views.children].find((button) => idFor(button) === id);
    if (tab) show(tab);
  }
  // Submenus use the same links as the index. Resolve hidden targets before
  // native fragment scrolling, including a second visit to the same anchor.
  study.addEventListener(
    "click",
    (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented) selectAnchor(link.hash.slice(1));
    },
    true
  );
  for (const button of views.children) {
    button.addEventListener("click", () => {
      if (current === button) return;
      show(button);
      // Tab switches should neither add a history entry nor scroll the page.
      // The explicit copy action includes only the current figure's settings.
      const url = new URL(location.href);
      url.hash = idFor(button);
      url.search = root.dataset.tour ? new URLSearchParams({ tour: root.dataset.tour }) : "";
      history.replaceState(history.state, "", url);
      document.dispatchEvent(new Event("site-url-change"));
    });
  }
  window.addEventListener("hashchange", () => selectAnchor(location.hash.slice(1)));
  root.addEventListener("model-ready", () => {
    model.hidden = false;
    show(current);
  });
  show(results);
  views.hidden = false;
  selectAnchor(location.hash.slice(1));
})();
