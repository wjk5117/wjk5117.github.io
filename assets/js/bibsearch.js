import { normalizeSearch } from "./publication-search.js";
import { highlightSearchTerm } from "./highlight-search-term.js";

const input = document.getElementById("bibsearch");
const status = document.getElementById("bib-results");
const items = Array.from(document.querySelectorAll("ol.bibliography > li"), (item) => ({
  item,
  // Include every author even when the visible name list is collapsed.
  text: normalizeSearch(item.querySelector("[data-authors]").dataset.authors + " " + item.textContent),
}));

function filterItems() {
  const words = normalizeSearch(input.value).split(" ");
  let count = 0;
  for (const { item, text } of items) {
    const match = words.every((word) => text.includes(word));
    item.classList.toggle("unloaded", !match);
    if (match) count++;
  }
  for (const group of document.querySelectorAll("ol.bibliography")) {
    const empty = !group.querySelector("li:not(.unloaded)");
    group.classList.toggle("unloaded", empty);
    const heading = group.previousElementSibling;
    if (heading?.matches("h2.bibliography")) heading.classList.toggle("unloaded", empty);
  }
  status.textContent = count ? count + (count === 1 ? " publication" : " publications") : "No matching publications.";
  status.classList.toggle("sr-only", count > 0);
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
  input.value = target ? "" : hash;
  filterItems();
  target?.scrollIntoView({ block: "start" });
}

input.addEventListener("input", filterItems);
window.addEventListener("hashchange", followHash);
followHash();
