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

// Separate scripts when someone types e.g. “MagLens钢筋” or “MobiCom2024”.
// Keep acronyms and model identifiers intact.
export function searchTerms(query) {
  return (
    normalizeSearch(query)
      .replace(/([a-z])(20\d{2})\b/g, "$1 $2")
      .match(/\p{Script=Han}+|[^\s\p{Script=Han}]+/gu) || []
  );
}

// A compound such as 钢筋锈蚀 can occur as two words in the text. Accept a
// complete partition into adjacent phrases of at least two characters, never
// a scattering of unrelated characters. Keep the work bounded on long pastes.
export function includesTerms(haystack, terms) {
  return terms.every((word) => {
    if (haystack.includes(word)) return true;
    if (word.length < 4 || word.length > 24 || !/^\p{Script=Han}+$/u.test(word)) return false;
    const ends = new Set([0]);
    for (const start of ends) {
      for (let end = start + 2; end <= word.length; end++) {
        if (!haystack.includes(word.slice(start, end))) break;
        if (end === word.length) return true;
        ends.add(end);
      }
    }
    return false;
  });
}

export function commandScore(text, query) {
  const terms = normalizeSearch(query);
  if (!terms) return { score: 1, indices: [] };
  const haystack = normalizeSearch(text);
  const matches = includesTerms(haystack, searchTerms(terms));
  if (!matches) return { score: 0, indices: [] };

  const index = haystack.indexOf(terms);
  const score = index < 0 ? 1 : index === 0 ? 3 : 2;
  // Only highlight an unmodified, contiguous title match. Normalization can
  // change character offsets (e.g. μTouch vs muTouch), and titles may have entities.
  const start = text.toLowerCase().indexOf(query.toLowerCase());
  const indices = start >= 0 && !text.includes("&") ? Array.from(query, (_, i) => i + start) : [];
  return { score, indices };
}
