// Local scorer for ninja-keys. Academic acronyms
// should match whole substrings, not scattered letters across several authors.
export function normalizeSearch(text) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("μ", "mu")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function commandScore(text, query) {
  const terms = normalizeSearch(query);
  if (!terms) return { score: 1, indices: [] };
  const haystack = normalizeSearch(text);
  const matches = terms.split(" ").every((word) => haystack.includes(word));
  if (!matches) return { score: 0, indices: [] };

  const index = haystack.indexOf(terms);
  const score = index < 0 ? 1 : index === 0 ? 3 : 2;
  // Only highlight an unmodified, contiguous title match. Normalization can
  // change character offsets (e.g. μTouch vs muTouch), and titles may have entities.
  const start = text.toLowerCase().indexOf(query.toLowerCase());
  const indices = start >= 0 && !text.includes("&") ? Array.from(query, (_, i) => i + start) : [];
  return { score, indices };
}
