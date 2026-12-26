// When printing hidden chapters, request their figures before the browser paginates.
window.addEventListener(
  "beforeprint",
  () => {
    for (const image of document.querySelectorAll('#main-content img[loading="lazy"]')) image.loading = "eager";
  },
  { once: true }
);

document.querySelectorAll("button.more-authors").forEach((button) => {
  button.addEventListener("click", () => {
    const names = document.getElementById(button.getAttribute("aria-controls"));
    names.hidden = !names.hidden;
    button.setAttribute("aria-expanded", String(!names.hidden));
    button.firstElementChild.hidden = !names.hidden;
    button.lastElementChild.hidden = names.hidden;
  });
});

(() => {
  // Native disclosures work without scripts. The toolbar uses the same
  // panel content and IDs, so the paper and its citation are only rendered once.
  document.querySelectorAll(".publications details.paper-disclosure").forEach((section) => section.replaceWith(section.lastElementChild));

  // Expand only one detail at a time within the current paper.
  document.querySelectorAll(".publications .links [data-panel]").forEach((panel) =>
    panel.addEventListener("click", function () {
      const links = this.closest(".links");
      const expand = this.getAttribute("aria-expanded") !== "true";
      links.querySelectorAll("[data-panel]").forEach((button) => {
        const open = expand && button === this;
        button.setAttribute("aria-expanded", String(open));
        links.parentElement.querySelector("." + button.dataset.panel + ".hidden").classList.toggle("open", open);
      });
    })
  );
  if (!window.jQuery) {
    for (const table of document.querySelectorAll("table")) {
      table.classList.toggle("table-dark", document.documentElement.dataset.theme === "dark");
      if (!table.closest('[class*="news"],[class*="card"],[class*="archive"],code')) {
        table.classList.add("table-hover");
      }
    }
    return;
  }
  $("a, .publications .links button").removeClass("waves-effect waves-light");

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
      offset: 116,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
})();

// The main menu needs only a disclosure, including on a slow/offline network.
(() => {
  const nav = document.getElementById("navbarNav");
  const toggle = document.querySelector('[aria-controls="navbarNav"]');
  if (!nav || !toggle) return;
  nav.querySelector(".nav-item.active > a")?.setAttribute("aria-current", "page");
  if (window.jQuery?.fn?.collapse) return;
  const desktop = matchMedia("(min-width:768px)");
  function change(open) {
    nav.classList.toggle("show", open);
    toggle.classList.toggle("collapsed", !open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", () => change(!nav.classList.contains("show")));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) change(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !nav.classList.contains("show")) return;
    change(false);
    toggle.focus({ preventScroll: true });
  });
  function leave(event) {
    if (!nav.classList.contains("show") || nav.contains(event.target) || toggle.contains(event.target)) return;
    change(false);
  }
  document.addEventListener("pointerdown", leave);
  document.addEventListener("focusin", leave);
  desktop.addEventListener("change", () => change(false));
})();
