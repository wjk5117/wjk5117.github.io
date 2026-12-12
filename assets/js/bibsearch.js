import { normalizeSearch } from "./publication-search.js";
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
  const metadata = Array.from(row.querySelectorAll(".title, .paper-original, .periodical, div.abstract"), (el) => el.textContent).join(" ");
  return {
    item,
    text: normalizeSearch([authors, venue, doi, metadata, zh ? "王纪科" : ""].join(" ")),
    links: new Set(Array.from(row.querySelectorAll("[data-resource]"), (link) => link.dataset.resource)),
  };
});

function filterItems() {
  const words = normalizeSearch(input.value).split(" ");
  let count = 0;
  for (const { item, text, links } of items) {
    const match = (!resource || links.has(resource)) && words.every((word) => text.includes(word));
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

function followHash() {
  let hash = location.hash.slice(1);
  try {
    hash = decodeURIComponent(hash);
  } catch {
    // A copied query can contain a literal percent sign.
  }
  const target = document.getElementById(hash)?.closest("ol.bibliography > li");
  resource = "";
  input.value = target ? "" : hash;
  filterItems();
  target?.scrollIntoView({ block: "start" });
}

group.hidden = false;
group.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  resource = button.dataset.filter;
  filterItems();
});
reset.addEventListener("click", () => {
  resource = "";
  input.value = "";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  filterItems();
  input.focus();
});
input.addEventListener("input", filterItems);
window.addEventListener("hashchange", followHash);
followHash();
