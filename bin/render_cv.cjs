// Run with Node + Playwright, Chromium, Open Sans and Noto Sans CJK SC.
// The checked-in PDF is served as a static asset. Jekyll needs no browser.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const cv = require("../assets/json/resume.json");
const profile = cv.basics;
const mark = fs.readFileSync(path.join(__dirname, "../assets/icons/field-mark.svg"), "utf8");
const output = process.argv[2] || path.join(__dirname, "../assets/pdf/jikewang_cv_latest.pdf");
const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const link = (url, text) => (url ? `<a href="${esc(new URL(url, profile.url).href)}">${esc(text)}</a>` : esc(text));
const month = (value) => {
  if (!value) return "Present";
  const [year, number] = value.split("-");
  return new Date(year, Number(number) - 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
};
const period = (item) => `${month(item.startDate)} - ${month(item.endDate)}`;
const row = (title, date, content) => `<div class="row"><div><b>${title}</b>${content}</div><time>${esc(date)}</time></div>`;
const section = (name, data, render) => `<h2>${esc(name)}</h2>${data.map(render).join("")}`;
const header = `<header><b>${esc(profile.name)}</b>Curriculum vitae</header>`;

const overview = `
  <div class="intro">
    <h1>${esc(profile.name)} <span lang="zh">${esc(profile.name_zh)}</span></h1>${mark}
  </div>
  <div class="contact">${link("mailto:" + profile.email, profile.email)} · ${link(profile.url, new URL(profile.url).host)}</div>
  ${section("Experience", cv.work, (w) => row(esc(w.position) + ", " + link(w.url, w.name), period(w), `<p>${esc(w.summary)}</p>`))}
  ${section("Education", cv.education, (e) =>
    row(link(e.url, e.institution), period(e), `<p>${esc(e.studyType)} in ${esc(e.area)} · ${esc(e.location)}</p><p>${esc(e.score || e.summary)}</p>`)
  )}
  <h2>Research overview</h2><p>${esc(profile.summary)}</p>
  ${section("Projects", cv.projects, (p) =>
    row(
      link(p.url, p.name.split(":")[0]),
      period(p),
      `<p>${esc(p.summary)} ${esc(p.highlights[0])}</p><p class="details">${esc(p.highlights[1])}</p>`
    )
  )}
`;

const publications =
  header +
  section(
    "Publications",
    cv.publications,
    (p) => `
  <article>
    <b>${link(p.url, p.name)}</b>
    <p>${esc(p.summary).replace(esc(profile.name), "<strong>" + esc(profile.name) + "</strong>")}</p>
    <p class="details">${esc(p.publisher)}</p>
  </article>`
  );
const service =
  header +
  section("Presentations", cv.presentations, (t) =>
    row(
      link(t.url, t.name),
      month(t.date),
      `<p>${esc(t.event)} · ${esc(t.location)} ${t.summary ? " · <strong>" + esc(t.summary) + "</strong>" : ""}</p>`
    )
  ) +
  section("Awards", cv.awards, (a) => row(link(a.url, a.title), a.date, `<span class="details"> · ${esc(a.awarder)}</span>`)) +
  section("Academic and teaching service", cv.volunteer, (s) =>
    row(
      link(s.url, s.position + ", " + s.organization),
      s.dateLabel,
      s.position === "Teaching Assistant" ? `<p>${esc([s.summary, ...s.highlights].join(" "))}</p>` : ""
    )
  );

const pages = [overview, publications, service];
const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<title>${esc(profile.name)} | Curriculum vitae</title>
<style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; font: 10pt/1.42 'Open Sans', sans-serif; color: #19302f }
section { width: 210mm; height: 296.8mm; padding: 14mm 16mm; position: relative; break-after: page }
section:last-child { break-after: auto }
a { color: inherit; text-decoration: none }
.intro, header, footer, .row { display: flex; justify-content: space-between; align-items: baseline; gap: 9pt }
.intro { align-items: center }
.intro svg { width: 36pt; height: 36pt }
h1 { font-size: 27pt; line-height: 1.25; margin: 0; letter-spacing: -1pt }
h1 span { font: 16pt 'Noto Sans CJK SC', sans-serif; letter-spacing: 1pt; margin-left: 5pt; color: #42635f }
h2 { font-size: 10pt; text-transform: uppercase; color: #00695d; letter-spacing: 1pt; margin: 15pt 0 7pt; padding-bottom: 4pt; border-bottom: 0.75pt solid #84b4ab }
.contact, a, strong { color: #00665a }
.contact { margin-top: 3pt }
.row { margin-top: 8pt }
.row > div { flex: 1 }
time { white-space: nowrap; color: #46645f; font-size: 9pt; font-weight: 600 }
b { color: #102d2a; font-weight: 700 }
p { margin: 2pt 0 0 }
.details { color: #425c59; font-size: 9.5pt }
header { font-size: 11pt; color: #46645f }
footer { position: absolute; bottom: 10mm; left: 16mm; right: 16mm; border-top: 0.6pt solid #c3d7d3; padding-top: 5pt; font-size: 9pt; color: #46645f }
article { margin-top: 17pt; text-wrap: pretty }
article b, article .details { text-wrap: balance }
section:last-child .row { margin-top: 11pt }
section:last-child h2 { margin-top: 19pt }
article b { display: block; font-size: 11pt }
article strong { color: #132e29 }
article p { margin-top: 3pt; font-size: 10.25pt }
</style><body>${pages
  .map(
    (page, i) =>
      `<section><main>${page}</main><footer><span>${link(profile.url, profile.name)} · Updated ${month(cv.meta.lastModified)}</span><span>${
        i + 1
      } / ${pages.length}</span></footer></section>`
  )
  .join("")}</body></html>`;

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  });
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ media: "print" });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    const gaps = await page
      .locator("section")
      .evaluateAll((pages) =>
        pages.map((p) => Math.floor(p.querySelector("footer").getBoundingClientRect().top - p.querySelector("main").getBoundingClientRect().bottom))
      );
    console.log("Space above footers (px)", gaps);
    if (gaps.some((gap) => gap < 12)) throw Error("Check pagination before generating the CV.");
    await page.pdf({ path: output, preferCSSPageSize: true, printBackground: true, tagged: true });
  } finally {
    await browser.close();
  }
})();
