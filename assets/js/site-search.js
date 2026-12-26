// One local index for both languages. Results are real links so a paper or
// experiment can be opened in a new tab, bookmarked, or copied from the menu.
import { normalizeSearch, searchTerms, includesTerms } from "./publication-search.js?v=2";

const dialog = document.getElementById("site-search");
const launch = document.getElementById("search-toggle");
if (dialog && launch) {
  const zh = document.documentElement.lang === "zh-Hans";
  const input = dialog.querySelector("#find-query");
  const list = dialog.querySelector("#site-results");
  const clear = dialog.querySelector(".finder-clear");
  const empty = dialog.querySelector(".finder-empty");
  const filters = [...dialog.querySelectorAll("[data-group]")];
  const total = dialog.querySelector(".finder-total");
  const toggle = document.querySelector('[aria-controls="navbarNav"]');
  const mac = /Mac|iPhone|iPod|iPad/.test(navigator.platform);
  const shortcut = mac ? "⌘ K" : "Ctrl K";
  launch.setAttribute("aria-keyshortcuts", "Control+k Meta+k");
  launch.setAttribute("aria-label", (zh ? "搜索" : "Search") + " (" + shortcut + ")");
  let selected = 0;
  let group = "all";
  let indexed;
  let source;

  function prepare() {
    if (indexed) return;
    indexed = (dialog.entries || []).map((item) => {
      const type = item.id.split("-")[0];
      const rawTitle = item.title || "";
      const title = type === "paper" ? rawTitle.replace(/ · [^·]+$/, "") : rawTitle;
      return {
        ...item,
        type,
        title,
        key: normalizeSearch(title),
        haystack: normalizeSearch([rawTitle, item.description, item.venue, item.section].filter(Boolean).join(" ")),
      };
    });
  }
  function score(entry, query, words) {
    if (group !== "all" && entry.type !== group) return -1;
    if (!query) {
      if (group !== "all") return 1;
      if (entry.featured) return 10;
      if (entry.type === "nav") return 9;
      return 0;
    }
    if (!includesTerms(entry.haystack, words)) return -1;
    const primary = entry.key;
    const weight =
      primary === query ? 120 : primary.startsWith(query) ? 80 : primary.includes(query) ? 60 : words.every((w) => primary.includes(w)) ? 40 : 20;
    const priority = { project: 6, demo: 5, paper: 4, nav: 3, social: 2, news: 1 };
    return weight + (priority[entry.type] || 0);
  }
  function select(index, scroll = true) {
    const count = list.children.length;
    if (!count) {
      input.removeAttribute("aria-activedescendant");
      return;
    }
    list.children[selected]?.setAttribute("aria-selected", "false");
    selected = (index + count) % count;
    const link = list.children[selected];
    link.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", link.id);
    if (scroll) link.scrollIntoView({ block: "nearest" });
  }
  function icon(name) {
    const i = document.createElement("i");
    i.className = "ti " + name;
    i.setAttribute("aria-hidden", "true");
    return i;
  }
  function result(entry, query, index) {
    const link = document.createElement(entry.href ? "a" : "button");
    if (entry.href) {
      link.href = entry.href;
      if (/^https?:/.test(entry.href)) {
        link.target = "_blank";
        link.rel = "noopener";
      }
    } else link.type = "button";
    link.tabIndex = -1;
    link.id = "find-match-" + index;
    link.setAttribute("role", "option");
    link.setAttribute("aria-selected", "false");
    const badge = document.createElement("span");
    badge.className = "finder-badge";
    if (entry.art || entry.preview) {
      const image = document.createElement("img");
      image.width = 78;
      image.height = 52;
      image.alt = "";
      image.loading = "lazy";
      image.src = entry.preview || new URL("../research/plates/" + entry.art + "-th.webp", import.meta.url).href;
      badge.append(image);
    } else {
      const menu = {
        "nav-experiments": "ti-hand-click",
        "nav-gallery": "ti-cube",
        "nav-about": "ti-user",
        "nav-projects": "ti-box",
        "nav-cv": "ti-file-text",
        "nav-news": "ti-calendar",
        "nav-publications": "ti-books",
        "social-email": "ti-mail",
      };
      badge.append(icon(menu[entry.id] || (entry.type === "news" ? "ti-calendar" : "ti-external-link")));
    }
    const copy = document.createElement("span");
    copy.className = "finder-copy";
    const detail = document.createElement("small");
    detail.textContent = entry.section + (entry.venue ? " · " + entry.venue : "");
    const name = document.createElement("span");
    const at = query ? entry.title.toLowerCase().indexOf(query.toLowerCase()) : -1;
    if (at < 0) name.textContent = entry.title;
    else {
      const mark = document.createElement("mark");
      mark.textContent = entry.title.slice(at, at + query.length);
      name.append(entry.title.slice(0, at), mark, entry.title.slice(at + query.length));
    }
    copy.append(detail, name);
    link.append(badge, copy, icon(link.target ? "ti-arrow-up-right" : "ti-arrow-right"));
    link.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" && (event.movementX || event.movementY)) select(index, false);
    });
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      dialog.close();
      if (!entry.href) entry.handler();
    });
    return link;
  }
  function render() {
    const raw = input.value.trim();
    const query = normalizeSearch(raw);
    const words = searchTerms(query);
    const matches = indexed
      .map((entry) => ({ entry, score: score(entry, query, words) }))
      .filter((r) => r.score >= 0)
      .sort((a, b) => b.score - a.score);
    filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.group === group)));
    list.replaceChildren(...matches.map(({ entry }, i) => result(entry, raw, i)));
    list.scrollTop = 0;
    clear.hidden = !raw;
    empty.hidden = !!matches.length;
    total.textContent = zh ? "共 " + matches.length + " 项" : matches.length + (matches.length === 1 ? " result" : " results");
    select(0, false);
  }
  function fitKeyboard() {
    const height = window.visualViewport?.height || innerHeight;
    dialog.style.setProperty("--finder-height", height + "px");
  }
  window.visualViewport?.addEventListener("resize", () => {
    if (dialog.open) fitKeyboard();
  });
  function open(event) {
    if (dialog.open || document.querySelector("dialog[open]")) return;
    source = event?.currentTarget?.matches?.("[data-open-search]") ? event.currentTarget : toggle?.getClientRects().length ? toggle : launch;
    if (toggle?.getAttribute("aria-expanded") === "true") toggle.click();
    prepare();
    group = "all";
    input.value = "";
    fitKeyboard();
    dialog.showModal();
    render();
    input.focus({ preventScroll: true });
  }
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      group = button.dataset.group;
      render();
      input.focus({ preventScroll: true });
    })
  );
  clear.addEventListener("click", () => {
    input.value = "";
    render();
    input.focus();
  });
  input.addEventListener("input", (e) => {
    if (!e.isComposing) render();
  });
  input.addEventListener("compositionend", render);
  input.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    // WebKit can let the search field consume Esc instead of dismissing its dialog.
    if (e.key === "Escape") {
      e.preventDefault();
      dialog.close();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      select(selected + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      list.children[selected]?.click();
    }
  });
  launch.addEventListener("click", open);
  for (const button of document.querySelectorAll("[data-open-search]")) {
    button.hidden = false;
    button.addEventListener("click", open);
  }
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.defaultPrevented || e.altKey || e.repeat) return;
    const shortcutKey = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
    const slash = e.key === "/" && !e.ctrlKey && !e.metaKey && !e.target.closest("input, textarea, select, [contenteditable]");
    if (!shortcutKey && !slash) return;
    if (document.querySelector("dialog[open]") && !dialog.open) return;
    e.preventDefault();
    if (dialog.open) input.focus();
    else open();
  });
  dialog.querySelector(".finder-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    // A just-followed fragment link has priority over the opener.
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!dialog.open && (active === document.body || active === launch || dialog.contains(active))) source?.focus({ preventScroll: true });
    });
  });
}
