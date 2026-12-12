(() => {
  const zh = document.documentElement.lang === "zh-Hans";
  const study = document.querySelector(".research-study");
  // Demonstrate each scan path once, only when the diagram is on screen.
  const coverage = study.querySelector(".scan-pair");
  if (coverage && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        if (document.documentElement.classList.contains("field-playing")) coverage.classList.add("scan-follow");
        observer.disconnect();
      },
      { threshold: 0.45 }
    );
    observer.observe(coverage);
  }

  const slider = study.querySelector(".study-split input");
  if (slider) {
    const split = slider.closest(".study-split");
    const update = () => {
      split.style.setProperty("--split", slider.value + "%");
      slider.setAttribute(
        "aria-valuetext",
        zh
          ? "照片 " + slider.value + "%，重建图像 " + (100 - slider.value) + "%"
          : slider.value + "% photo, " + (100 - slider.value) + "% reconstruction"
      );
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

  const travel = study.querySelector(".switch-travel");
  if (travel) {
    const updateSwitch = () => {
      const distance = Number(travel.value);
      study.querySelector(".switch-key").setAttribute("transform", `translate(0 ${8 + distance * 0.5})`);
      study.querySelector(".switch-field").style.opacity = 0.2 + distance * 0.008;
      travel.setAttribute("aria-valuetext", zh ? "按键行程 " + distance + "%" : distance + "% of key travel");
    };
    travel.addEventListener("input", updateSwitch);
    study.querySelectorAll("[data-travel]").forEach((button) => {
      button.addEventListener("click", () => {
        travel.value = button.dataset.travel;
        updateSwitch();
      });
    });
    updateSwitch();
  }

  const rotor = study.querySelector(".magnet-angle");
  if (rotor) {
    const labels = study.querySelectorAll(".disc-code");
    function updateAngle() {
      const index = Number(rotor.value);
      const angle = index * 45;
      const bits = labels[index].textContent;
      study.querySelector(".disc-rotor").setAttribute("transform", `rotate(${angle})`);
      labels.forEach((label, i) => label.classList.toggle("selected-code", i === index));
      study.querySelector(".angle-output").textContent = angle + "°";
      study.querySelector(".bit-output").textContent = bits;
      rotor.setAttribute("aria-valuetext", angle + (zh ? " 度，编码 " : " degrees, code ") + bits.split("").join(" "));
    }
    rotor.addEventListener("input", updateAngle);
    study.querySelectorAll("[data-turn]").forEach((button) => {
      button.addEventListener("click", () => {
        rotor.value = (Number(rotor.value) + Number(button.dataset.turn) + labels.length) % labels.length;
        updateAngle();
      });
    });
    updateAngle();
  }

  const snowButtons = study.querySelectorAll(".snow-controls button");
  snowButtons.forEach((button) => {
    button.addEventListener("click", () => {
      for (const option of snowButtons) {
        const active = option === button;
        option.setAttribute("aria-pressed", String(active));
        document.getElementById(option.getAttribute("aria-controls")).hidden = !active;
      }
    });
  });

  const citation = study.querySelector("#cite");
  if (citation) {
    study.querySelector(".cite-link").addEventListener("click", () => {
      citation.open = true;
    });
    citation.querySelector("button").addEventListener("click", async () => {
      const status = citation.querySelector('[role="status"]');
      try {
        await navigator.clipboard.writeText(citation.querySelector("pre").textContent.trim());
        status.textContent = zh ? "已复制" : "Copied!";
      } catch {
        status.textContent = zh ? "请选中并复制上方的引用。" : "Please select and copy the citation above.";
      }
    });
  }

  const sections = Array.from(study.querySelectorAll(".study-body nav a"));
  const highlight = () => {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd
      ? sections[sections.length - 1]
      : sections.filter((a) => document.querySelector(a.hash)?.getBoundingClientRect().top <= 130).pop() || sections[0];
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
    toggle.textContent = zh ? (actual ? "适应屏幕" : "原始尺寸") : actual ? "Fit to screen" : "Full size";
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
})();
