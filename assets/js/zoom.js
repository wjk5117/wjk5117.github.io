// Initialize medium zoom.
$(document).ready(function () {
  const zoom = mediumZoom("[data-zoomable]", {
    background: "var(--global-bg-color)",
    margin: 18,
  });
  document.querySelectorAll(".publications img[data-zoomable]").forEach((figure) => {
    figure.setAttribute("role", "button");
    figure.setAttribute("aria-label", "Enlarge figure for " + figure.alt);
    figure.tabIndex = 0;
    figure.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        zoom.toggle({ target: figure });
      }
    });
  });
});
