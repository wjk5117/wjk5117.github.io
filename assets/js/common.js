document.querySelectorAll("button.more-authors").forEach((button) => {
  button.addEventListener("click", () => {
    const names = document.getElementById(button.getAttribute("aria-controls"));
    names.hidden = !names.hidden;
    button.setAttribute("aria-expanded", String(!names.hidden));
    button.firstElementChild.hidden = !names.hidden;
    button.lastElementChild.hidden = names.hidden;
  });
});

$(document).ready(function () {
  // Expand only one detail at a time within the current paper.
  $(".publications .links [data-panel]").on("click", function () {
    const links = this.parentElement;
    const expand = this.getAttribute("aria-expanded") !== "true";
    links.querySelectorAll("[data-panel]").forEach((button) => {
      const open = expand && button === this;
      button.setAttribute("aria-expanded", String(open));
      links.parentElement.querySelector("." + button.dataset.panel + ".hidden").classList.toggle("open", open);
    });
  });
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
});
