(() => {
  const study = document.querySelector(".research-study");
  const slider = study.querySelector('input[type="range"]');
  if (slider) {
    const split = slider.closest(".study-split");
    const update = () => {
      split.style.setProperty("--split", slider.value + "%");
      slider.setAttribute("aria-valuetext", slider.value + "% photo, " + (100 - slider.value) + "% reconstruction");
    };
    slider.addEventListener("input", update);
    study.querySelectorAll("[data-value]").forEach((button) => {
      button.addEventListener("click", () => {
        slider.value = button.dataset.value;
        update();
      });
    });
    update();
  }

  const sections = Array.from(study.querySelectorAll(".study-body nav a"));
  const highlight = () => {
    const current = sections.filter((a) => document.querySelector(a.hash)?.getBoundingClientRect().top <= 130).pop() || sections[0];
    for (const a of sections) {
      if (a === current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  };
  if (sections.length) {
    window.addEventListener("scroll", highlight, { passive: true });
    highlight();
  }

  const dialog = study.querySelector("dialog");
  if (!dialog?.showModal) return;
  const image = dialog.querySelector("img");
  const toggle = dialog.querySelector(".toggle-size");
  function setScale(actual) {
    image.style.width = actual ? "auto" : "100%";
    image.style.maxHeight = actual ? "none" : "64dvh";
    toggle.textContent = actual ? "Fit to screen" : "Full size";
    toggle.setAttribute("aria-pressed", String(actual));
    image.parentElement.scrollTo(0, 0);
  }
  toggle.addEventListener("click", () => setScale(toggle.getAttribute("aria-pressed") !== "true"));
  dialog.querySelector(".close-figure").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  for (const link of study.querySelectorAll(".research-figure a")) {
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      dialog.querySelector("a").href = link.href;
      dialog.querySelector("p").textContent = link.nextElementSibling.textContent;
      dialog.showModal();
      setScale(false);
    });
  }
  study.querySelector(".cite-link")?.addEventListener("click", () => {
    const cite = study.querySelector("#cite");
    if (cite) cite.open = true;
  });
})();
