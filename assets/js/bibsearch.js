import { normalizeSearch, searchTerms, includesTerms } from "./publication-search.js?v=2";
import { highlightSearchTerm } from "./highlight-search-term.js";

const zh = document.documentElement.lang === "zh-Hans";
const input = document.getElementById("bibsearch");
const status = document.getElementById("bib-results");
const group = document.querySelector(".resource-filters");
const reset = document.querySelector(".clear-search");
let resource = "";
const items = Array.from(document.querySelectorAll("ol.bibliography > li"), (item) => {
  const row = item.querySelector("[data-authors]");
  const { authors, venue, doi } = row.dataset;
  const metadata = Array.from(row.querySelectorAll(".title, .paper-original, .paper-point, .periodical, div.abstract"), (el) => el.textContent).join(
    " "
  );
  return {
    item,
    key: "paper-" + row.dataset.paper,
    text: normalizeSearch([authors, venue, doi, metadata, "王纪科"].join(" ")),
    links: new Set(Array.from(row.querySelectorAll("[data-resource]"), (link) => link.dataset.resource)),
  };
});

function filterItems() {
  const words = searchTerms(input.value);
  let count = 0;
  for (const { item, text, links } of items) {
    const match = (!resource || links.has(resource)) && includesTerms(text, words);
    item.classList.toggle("unloaded", !match);
    if (match) count++;
  }
  for (const group of document.querySelectorAll("ol.bibliography")) {
    const empty = !group.querySelector("li:not(.unloaded)");
    group.classList.toggle("unloaded", empty);
    const heading = group.previousElementSibling;
    if (heading?.matches("h2.bibliography")) heading.classList.toggle("unloaded", empty);
  }
  status.textContent = zh
    ? count
      ? "共 " + count + " 篇论文"
      : "没有符合条件的论文。"
    : count
      ? count + (count === 1 ? " publication" : " publications")
      : "No matching publications.";
  reset.hidden = !resource && !input.value;
  for (const button of group.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === resource));
  }
  highlightSearchTerm({ search: input.value.trim().toLowerCase(), selector: "ol.bibliography > li:not(.unloaded)" });
}

// A fragment keeps search terms local while making a filtered collection
// bookmarkable. Old #keyword links, article IDs and skip links still work.
const switcher = document.querySelector(".paper-mode");
const list = document.querySelector(".post .publications");
const resources = new Set(Array.from(group.querySelectorAll("button"), (el) => el.dataset.filter));
let pending;

function showGallery(enabled) {
  if (!switcher) return;
  list.classList.toggle("paper-gallery", enabled);
  for (const btn of switcher.querySelectorAll("button")) {
    btn.setAttribute("aria-pressed", String((btn.dataset.mode === "gallery") === enabled));
  }
}
function saveView() {
  clearTimeout(pending);
  const url = new URL(location.href);
  if (list.classList.contains("paper-gallery")) url.searchParams.set("view", "gallery");
  else url.searchParams.delete("view");
  const filters = new URLSearchParams();
  if (input.value.trim()) filters.set("q", input.value.trim());
  if (resource) filters.set("has", resource);
  url.hash = filters.toString();
  if (url.href !== location.href) {
    history.replaceState(history.state, "", url);
    document.dispatchEvent(new Event("site-url-change"));
  }
}
function restoreView() {
  clearTimeout(pending);
  const hash = location.hash.slice(1);
  let token = hash;
  try {
    token = decodeURIComponent(hash);
  } catch {
    // Old #keyword links may contain a literal percent sign.
  }
  const node = document.getElementById(token);
  const paper = node?.closest("ol.bibliography > li");
  const gallery = new URL(location.href).searchParams.get("view") === "gallery";
  showGallery(gallery && !paper);
  if (!node || paper) {
    const filters = /^(?:q|has)=/.test(hash) ? new URLSearchParams(hash) : null;
    const key = filters?.get("has");
    resource = resources.has(key) ? key : "";
    input.value = paper ? "" : filters ? filters.get("q") || "" : token;
  }
  filterItems();
  paper?.scrollIntoView({ block: "start" });
}

group.hidden = false;
group.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  resource = button.dataset.filter;
  filterItems();
  saveView();
});
reset.addEventListener("click", () => {
  resource = "";
  input.value = "";
  filterItems();
  saveView();
  input.focus();
});
input.addEventListener("input", (event) => {
  clearTimeout(pending);
  if (event.isComposing) return;
  filterItems();
  pending = setTimeout(saveView, 300);
});
input.addEventListener("compositionend", () => {
  filterItems();
  saveView();
});
input.addEventListener("change", saveView);
if (switcher) {
  switcher.hidden = false;
  switcher.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    showGallery(button.dataset.mode === "gallery");
    saveView();
  });
}
window.addEventListener("hashchange", restoreView);
// The local index includes Chinese titles and summaries even in the English
// edition. Reuse it once all deferred scripts have populated the search dialog.
function initSearch() {
  const index = document.getElementById("site-search")?.entries;
  if (index) {
    const entries = new Map(index.map((entry) => [entry.id, entry]));
    for (const row of items) {
      const extra = entries.get(row.key);
      if (extra) row.text += " " + normalizeSearch(extra.title + " " + extra.description);
    }
  }
  restoreView();
}
if (document.readyState === "complete") initSearch();
else document.addEventListener("DOMContentLoaded", initSearch, { once: true });
