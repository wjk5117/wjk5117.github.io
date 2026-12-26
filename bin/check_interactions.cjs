// Optional smoke check for a local production build. No server or internet needed.
// Use Playwright and a WebGL 2 capable Chromium (set CHROMIUM to its executable).
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../_site");
const origin = "http://preview.localhost";

// One nondefault configuration per exhibit. Verify actual round trips through
// the controls, including the asynchronously loaded single-sensor recording.
const figures = {
  maglens: { corrosion: "point=bottom&hours=36", interactive: "photo=32&scan=5", hardware: "progress=46", overview: "shape=cross" },
  dualstrike: { defense: "lift=68", interactive: "travel=70", results: "test=shielding" },
  polaris: { headings: "heading=135&progress=44", interactive: "angle=315", recording: "sensor=6&sample=213" },
  metro: { decoder: "tag=SNN&progress=96", interactive: "arrow=left&snow=heavy", results: "height=35" },
};

async function local(route) {
  const url = new URL(route.request().url());
  const file = path.resolve(root, "." + decodeURIComponent(url.pathname) + (url.pathname.endsWith("/") ? "index.html" : ""));
  if (url.origin !== origin || !file.startsWith(root + path.sep)) return route.abort();
  if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "Missing " + url.pathname });
  return route.fulfill({ path: file });
}

// A horizontal swipe previews frames. Only the next tap follows the link.
async function checkSwipe(page, base) {
  const frame = page.locator('a.demo-tile[href$="/metro_project/#results"] .demo-preview');
  await frame.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const rect = await frame.boundingBox();
  const session = await page.context().newCDPSession(page);
  const touch = (type, fraction) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x: rect.x + fraction * rect.width, y: rect.y + rect.height / 2 }],
    });
  await touch("touchStart", 0.1);
  for (const x of [0.25, 0.5, 0.75, 0.9]) await touch("touchMove", x);
  await touch("touchEnd");
  await frame.locator(".demo-frames").waitFor();
  assert.equal(page.url(), base + "projects/experiments/");
  await frame.tap();
  await page.waitForURL(base + "projects/metro_project/#results");
  await session.detach();
}

async function run(browser, phone) {
  const width = phone ? 375 : 1366;
  const base = origin + (phone ? "/zh/" : "/");
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: phone, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  const find = (s) => page.locator(s);
  const visit = (href) => page.goto(href, { waitUntil: "domcontentloaded" });
  const activate = (button) => (phone ? button.tap() : button.click());
  const fits = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, page.url());
  try {
    page.setDefaultTimeout(15000);
    await page.route("**/*", local);
    await page.addInitScript((mobile) => {
      // Exercise the static fallback on the phone. Avoid the system clipboard.
      if (mobile) window.DecompressionStream = undefined;
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (value) => {
            window.copied = value;
          },
        },
      });
      localStorage.setItem("theme", mobile ? "dark" : "light");
    }, phone);
    await visit(base);
    const paper = find(".publications .bibliography li").first();
    const key = await paper.locator("[data-paper]").getAttribute("data-paper");
    const abstract = paper.locator("button[data-panel=abstract]");
    const bib = paper.locator("button[data-panel=bibtex]");
    await activate(abstract);
    await paper.locator(".abstract.hidden.open").waitFor();
    await activate(bib);
    await paper.locator(".bibtex.hidden.open pre").waitFor();
    assert.equal(await abstract.getAttribute("aria-expanded"), "false");
    await activate(bib);
    await page.keyboard.press("/");
    const query = find("#find-query");
    const results = find("#site-results a");
    await query.fill(phone ? "Polaris代码" : "Polaris code");
    assert.equal(await results.first().getAttribute("href"), "https://github.com/wjk5117/Polaris");
    await query.fill(phone ? "MagLens 视频" : "MagLens video");
    const videos = await results.evaluateAll((items) => items.map((item) => item.href));
    assert.equal(new Set(videos.filter((href) => href.startsWith("https://www.youtube.com/"))).size, 2);
    await query.fill("CV PDF");
    assert.match(await results.first().getAttribute("href"), /\/assets\/pdf\/jikewang_cv_latest\.pdf\?v=\d+/);
    await query.fill("雪地箭头");
    await page.keyboard.press("Enter");
    await page.waitForURL(base + "projects/metro_project/#decoder");
    await find("#decoder").waitFor();
    await visit(base + "projects/experiments/");
    const demos = await find("a.demo-tile").evaluateAll((tiles) => tiles.map((t) => t.href));
    if (phone) await checkSwipe(page, base);
    const expected = [];
    for (const [project, chapters] of Object.entries(figures)) {
      for (const [id, params] of Object.entries(chapters)) {
        const url = base + "projects/" + project + "_project/";
        expected.push(url + "#" + id);
        const link = url + "?" + params + "#" + id;
        await visit(link);
        await find("#" + id).waitFor();
        assert.equal(await find(".static-note").isVisible(), false);
        // Check the landing position before tapping any button scrolls it into view.
        await page.evaluate(() => document.fonts.ready);
        const heading = await find("#" + id).boundingBox();
        assert.ok(heading.y > 32 && heading.y < 844, link + " opened at " + heading.y);
        if (id === "decoder") {
          const poles = await find(".road-flip b").evaluateAll((nodes) => nodes.map((node) => [node.textContent, getComputedStyle(node).color]));
          assert.equal(poles.map(([pole]) => pole).join(""), "SNN");
          assert.notEqual(poles[0][1], poles[1][1], "METRO pole colors lost during the build");
        }
        if (id === "recording") await find('.trace-array [data-sensor="6"][aria-pressed="true"]').waitFor();
        await activate(find(id === "interactive" ? ".lab-share" : ".chapter-share"));
        await page.waitForFunction(() => !!window.copied);
        assert.equal(await page.evaluate(() => window.copied), link);
        await fits();
      }
    }
    assert.deepEqual(demos.sort(), expected.sort());
    // Switch editions before single-sensor data is available. The other
    // edition should recover the requested sensor and the exact sample.
    const recording = "projects/polaris_project/?" + figures.polaris.recording + "#recording";
    const csv = "**/RawData_1.csv*";
    await page.route(csv, (route) => route.abort(), { times: 1 });
    const requested = page.waitForRequest(csv);
    await visit(base + recording);
    await requested;
    await find(".chapter-share").waitFor();
    assert.equal(await find(".trace-array").isVisible(), false);
    await activate(find(".language-link"));
    await page.waitForURL(origin + (phone ? "/" : "/zh/") + recording);
    await find('.trace-array [data-sensor="6"][aria-pressed="true"]').waitFor();
    assert.equal(await find(".trace-probe").inputValue(), "213");
    await fits();
    // A paper's text column has no scroll box on phones. Check the visible
    // title after opening a direct link, then after changing editions.
    await visit(base + "#" + key);
    const atPaper = () =>
      page.waitForFunction((key) => {
        const title = document.getElementById(key).querySelector(".title").getBoundingClientRect();
        return title.top >= document.querySelector("#navbar").getBoundingClientRect().bottom && title.top < innerHeight;
      }, key);
    await atPaper();
    await activate(find(".language-link"));
    await page.waitForURL(origin + (phone ? "/" : "/zh/") + "#" + key);
    await atPaper();
    const gallery = base + "publications/?view=gallery";
    await visit(gallery);
    const entries = await find(".plate-launch").evaluateAll((links) => links.map((a) => a.dataset.plate));
    assert(entries.length > 0);
    const action = (s) => find('.plate-viewer [data-act="' + s + '"]');
    const first = find(".plate-launch").first();
    assert.equal(await first.evaluate((a) => a.href), gallery + "&model=" + entries[0]);
    await activate(first);
    await find(".plate-viewer[open]").waitFor();
    await activate(action("next"));
    await page.goBack();
    await find(".plate-viewer").waitFor({ state: "hidden" });
    assert.equal(page.url(), gallery);
    for (const name of entries) {
      const url = gallery + "&model=" + name + "&part=2&layers=split";
      await visit(url);
      await find(".plate-viewer[open]").waitFor();
      await find(".plate-wait").waitFor({ state: "hidden" });
      if (phone) {
        const photo = find(".plate-stage img");
        await photo.waitFor();
        await photo.evaluate((image) => image.decode());
        assert.equal(await photo.evaluate((image) => new URL(image.src).pathname), "/assets/research/views/" + name + "-2-split.webp");
      } else {
        await find(".plate-stage.live").waitFor();
        assert.equal(await find(".plate-stage canvas").evaluate((c) => c.getContext("webgl2").getError()), 0);
      }
      assert.equal(await action("separate").getAttribute("aria-pressed"), "true");
      assert.equal(await find('.plate-pieces [aria-pressed="true"]').getAttribute("data-piece"), "2");
      await activate(action("share"));
      assert.equal(await page.evaluate(() => window.copied), url);
      // Verify that the labels in the initial view and the text controls
      // address the same parts, even in the phone's static fallback.
      const guides = find(".plate-guides");
      assert.equal(await guides.isVisible(), false);
      await activate(action("reset"));
      const guide = guides.locator("button").first();
      await guide.waitFor();
      const id = await guide.getAttribute("data-guide");
      assert.equal(await find(".plate-credit .plate-reference").isVisible(), true);
      await activate(guide);
      assert.equal(await find('.plate-pieces [aria-pressed="true"]').getAttribute("data-piece"), id);
      assert.equal(await guides.isVisible(), false);
      const tab = await action("model").innerText();
      await activate(action("source"));
      await find(".plate-stage img").evaluate((image) => image.decode());
      assert.equal(await action("model").innerText(), tab);
      assert.equal(await guides.isVisible(), false);
      await fits();
      await page.keyboard.press("Escape");
      await page.waitForURL(gallery);
      assert.equal(await find(".language-link").evaluate((a) => a.search), "?view=gallery");
    }
    assert.deepEqual(errors, []);
    console.log(base, width + "px", demos.length + " figures,", entries.length + (phone ? " fixed views" : " models"), "OK");
  } finally {
    await page.close();
  }
}

// Keep the papers and navigation usable even when the browser disables scripts.
async function checkPlain(browser) {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 780 } });
  try {
    page.setDefaultTimeout(6000);
    await page.route("**/*", local);
    await page.goto(origin + "/zh/");
    assert.equal(await page.locator(".home-gallery").isVisible(), false);
    await page.goto(origin + "/zh/publications/");
    assert.equal(await page.locator("#navbarNav a:visible").count(), 5);
    const disclosures = page.locator(".paper-disclosure");
    for (const i of [0, 1]) {
      await disclosures.nth(i).locator("summary").click();
      await disclosures.nth(i).locator(".hidden").waitFor();
      assert.ok((await disclosures.nth(i).boundingBox()).width > 300);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    console.log("Navigation, abstract and BibTeX without JavaScript OK");
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try {
    await run(browser, false);
    await run(browser, true);
    await checkPlain(browser);
  } finally {
    await browser.close();
  }
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
