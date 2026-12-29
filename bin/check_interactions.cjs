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
  maglens: {
    results: "distance=3",
    corrosion: "point=bottom&hours=36",
    interactive: "photo=32&scan=5",
    hardware: "progress=46",
    overview: "shape=cross",
  },
  dualstrike: { injection: "event=typing&frame=780", results: "test=shielding", interactive: "travel=70", defense: "lift=68" },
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

// Check the readings independently of the field animation. The two editions
// should agree on the selected task, scan footprint, key event, angle and tag.
async function checkObservatory(page, base, phone) {
  const url = base + "projects/observatory/";
  const find = (s) => page.locator(s);
  const click = (selector) => (phone ? find(selector).tap() : find(selector).click());
  const enter = async (id) => {
    await click('.observatory-track a[href="#' + id + '"]');
    await find("#" + id + " .stage-view").waitFor();
    assert.equal(await find(".observatory-scene:visible").count(), 1);
    assert.equal(await find(".observatory-track [aria-current]").getAttribute("href"), "#" + id);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), page.viewportSize().width);
  };
  const seek = async (id, n) => {
    await find("#" + id + " input").evaluate((input, value) => {
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }, n);
  };
  await page.goto(base);
  await click(".observatory-link");
  await page.waitForURL(url);
  await find(".observatory-field.ready").waitFor();
  assert.equal(await find(".field-toggle").getAttribute("aria-pressed"), "false");
  await click(".observatory-reverse");
  assert.equal(await find(".observatory-reverse").getAttribute("aria-pressed"), "true");

  assert.deepEqual(await find(".observatory-track a").evaluateAll((links) => links.map((link) => link.hash)), [
    "#maglens",
    "#dualstrike",
    "#polaris",
    "#metro",
  ]);
  const film = async (id, name) => {
    await click("#" + id + " .stage-film");
    await find(".observatory-film[open]").waitFor();
    assert.match(await find("#film-name").textContent(), new RegExp(name));
    assert.ok((await find(".observatory-film video").getAttribute("src")).includes(id + ".mp4"));
    await click(".observatory-film button");
    await find(".observatory-film").waitFor({ state: "hidden" });
  };
  await enter("metro");
  for (const [i, expected] of ["NNN", "SSS", "SNS"].entries()) {
    await click("#metro .stage-choice button:nth-child(" + (i + 1) + ")");
    for (const n of [0, 1, 2, 3]) {
      await seek("metro", n * 250);
      assert.equal(await find("#metro .stage-signal").textContent(), expected.slice(0, n).padEnd(3, "·"));
    }
  }
  const currentTrial = async (id, anchor, settings = {}) => {
    const source = find("#" + id + " .stage-source");
    const dest = new URL(await source.evaluate((el) => el.href));
    assert.equal(dest.origin + dest.pathname, base + "projects/" + id + "_project/");
    assert.equal(dest.hash, anchor);
    assert.equal(await find("#" + id + " .stage-venue").evaluate((el) => el.href), dest.href);
    assert.match(dest.searchParams.get("tour"), new RegExp("^" + id + "(\\.\\d+){4}\\.(show|hide)$"));
    for (const [key, value] of Object.entries(settings)) assert.equal(dest.searchParams.get(key), value);
  };
  const checkReturn = async () => {
    await find(".result-route").waitFor();
    await page.evaluate(() => document.fonts.ready);
    const button = await find(".result-back").boundingBox();
    const header = await find("#navbar").boundingBox();
    assert.ok(
      button.y >= header.y + header.height && button.y + button.height <= page.viewportSize().height,
      "Tour return link is obscured on " + page.url()
    );
    assert.equal(await find(".study-try").isVisible(), false);
    assert.equal(await find(".study-feature").isVisible(), phone);
  };
  await currentTrial("metro", "#interactive", { arrow: "either", snow: "heavy" });
  await click("#metro .stage-source");
  await page.waitForURL((u) => u.pathname.endsWith("/projects/metro_project/") && u.hash === "#interactive");
  await checkReturn();
  assert.deepEqual(await find(".lab-passes strong").allTextContents(), ["10/10", "0/10"]);
  assert.equal(await find(".arrow-controls [aria-pressed=true]").getAttribute("data-arrow"), "2");
  await click(".result-back");
  await find("#metro .stage-view").waitFor();
  assert.equal(await find("#metro input").inputValue(), "750");
  assert.equal(await find("#metro .stage-signal").textContent(), "SNS");
  await film("metro", "METRO");
  await enter("polaris");
  await find("#polaris select").selectOption("45");
  assert.equal(await find("#polaris details").evaluate((el) => el.open), false);
  await seek("polaris", 500);
  assert.equal(await find("#polaris .stage-signal .read").count(), 4);
  await find("#polaris input").press("End");
  await find("#polaris details[open]").waitFor();
  assert.equal(await find(".stage-error").innerText(), "1.25°");
  assert.equal(await find("#polaris .stage-signal .read").count(), 5);
  assert.match(await find("#polaris output").innerText(), /45°/);
  await currentTrial("polaris", "#headings", { heading: "45" });
  await click("#polaris .stage-source");
  await page.waitForURL((u) => u.pathname.endsWith("/projects/polaris_project/") && u.hash === "#headings");
  await checkReturn();
  assert.equal(await find(".ex-views [aria-pressed=true]").getAttribute("aria-controls"), "headings");
  assert.match(new URL(page.url()).searchParams.get("tour"), /^polaris\.45\.1000\./);
  assert.equal(await find(".bearing-results [aria-pressed=true]").getAttribute("data-angle"), "45");
  await page.goBack();
  await find("#polaris .stage-view").waitFor();
  assert.equal(await find("#polaris select").inputValue(), "45");
  assert.equal(await find("#polaris input").inputValue(), "1000");

  await enter("maglens");
  assert.equal(await find("#maglens details").evaluate((el) => el.open), false);
  await click("#maglens .stage-view");
  await click(".stage-scan-next");
  assert.equal(await find("#maglens .stage-signal .read").count(), 2);
  await click(".language-link");
  await page.waitForURL((u) => u.pathname === (phone ? "/projects/observatory/" : "/zh/projects/observatory/") && u.hash === "#maglens");
  await find("#maglens .stage-view").waitFor();
  assert.equal(await find("#maglens .stage-signal .read").count(), 2);
  for (let n = 2; n < 9; n++) await seek("maglens", n);
  assert.equal(await find("#maglens .stage-signal .read").count(), 9);
  await find("#maglens details[open]").waitFor();
  await click(".stage-scan-next");
  await find(".observatory-compare[open]").waitFor();
  await find(".lab-pair img").evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())));
  await click(".observatory-compare button");
  await click("#maglens .stage-reset");
  assert.equal(await find("#maglens .stage-signal .read").count(), 0);

  const coil = "**/assets/research/observatory/coil.webp*";
  await page.route(coil, (route) => route.abort(), { times: 1 });
  await click("#maglens .stage-next");
  await find("#dualstrike .stage-retry").waitFor();
  assert.ok(await find("#dualstrike .stage-still").isVisible());
  const retry = page.waitForRequest(coil);
  await click("#dualstrike .stage-retry");
  assert.ok(new URL((await retry).url()).searchParams.has("retry"));
  await find("#dualstrike .stage-view").waitFor();
  // With reduced motion the injected K must be clear on first view. Rewind
  // and check the illustrated field, sensor response and computer separately.
  const signal = find("#dualstrike .stage-signal .read");
  const output = find("#dualstrike output");
  assert.equal(await find("#dualstrike [data-event=injection]").getAttribute("aria-pressed"), "true");
  assert.equal(await signal.count(), 3);
  assert.match(await output.innerText(), /No press.*K received|键帽未动.*收到 K/);
  assert.match(await find("#dualstrike .stage-source").getAttribute("href"), /dualstrike_project\/\?tour=dualstrike\.[^#]+#results$/);
  for (const [progress, count] of [
    [0, 0],
    [190, 1],
    [500, 2],
    [850, 3],
  ]) {
    await seek("dualstrike", progress);
    assert.equal(await signal.count(), count);
  }
  await find("#dualstrike details[open]").waitFor();
  await film("dualstrike", "DualStrike");
  await click("#dualstrike [data-event=typing]");
  assert.match(await output.innerText(), /Key pressed.*K received|按下 K 键.*收到 K/);
  await seek("dualstrike", 500);
  await enter("maglens");
  await enter("dualstrike");
  await click(".language-link");
  await page.waitForURL((u) => u.pathname === new URL(url).pathname && u.hash === "#dualstrike");
  await find("#dualstrike .stage-view").waitFor();
  assert.equal(await find("#dualstrike input").inputValue(), "500");
  assert.equal(await find("#dualstrike [data-event=typing]").getAttribute("aria-pressed"), "true");
  assert.equal(await signal.count(), 2);
  await find("#dualstrike input").press("End");
  await click("#dualstrike [data-event=injection]");
  assert.equal(await find("#dualstrike input").inputValue(), "1000");
  assert.equal(await signal.count(), 3);
  await click("#dualstrike .stage-reset");
  assert.equal(await signal.count(), 0);
  assert.equal(await find("#dualstrike details").evaluate((el) => el.open), false);
  await click("#dualstrike summary");
  await find("#dualstrike details[open]").waitFor();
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
    // The first figure in each group should explain the primary result.
    const firstFigures = await find(".demo-set").evaluateAll((sets) => sets.map((set) => set.querySelector("a.demo-tile").hash));
    assert.deepEqual(firstFigures, ["#interactive", "#injection", "#headings", "#decoder"]);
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
        if (id === "recording") {
          const active = find('.trace-array [data-sensor="6"][aria-pressed="true"]');
          await active.waitFor();
          await find(".trace-raster canvas").waitFor();
          assert.match(await active.getAttribute("aria-label"), /Z 29\.52 µT/);
          assert.equal(await find(".raster-axis .trace-light").innerText(), "6");
        }
        if (id === "results" && project === "maglens") assert.equal(await find(".depth-label").textContent(), "3 cm");
        if (id === "results" && project === "metro") assert.equal(await find(".clearance-tag-pair .in-range strong").innerText(), "5/10");
        if (id === "headings" || id === "injection") {
          assert.equal(await find(".lab-shortcut").getAttribute("href"), id === "headings" ? "#recording" : "#injection");
          assert.equal(await find(".study-body").getAttribute("data-featured"), id === "headings" ? "recording" : "findings");
        }
        if (id === "injection") {
          await find("#injection .ex-share").waitFor();
          assert.equal(await find("#injection .ex-bar input").inputValue(), "780");
          assert.equal(await find("#injection .ex-choices button").nth(1).getAttribute("aria-pressed"), "true");
        }
        const share =
          id === "interactive"
            ? ".lab-share"
            : id === "injection"
              ? ".ex-share"
              : id === "headings" || (project === "dualstrike" && id === "results")
                ? ".result-share"
                : ".chapter-share";
        if (phone && share === ".chapter-share") {
          const button = await find(".chapter-picker .chapter-share").boundingBox();
          const header = await find("#navbar").boundingBox();
          assert.ok(button.y >= header.y + header.height && button.y + button.height <= 844, "Chapter link obscured on " + link);
        }
        await activate(find(share));
        await page.waitForFunction(() => !!window.copied);
        assert.equal(await page.evaluate(() => window.copied), link);
        if (phone && id === "recording") {
          await activate(find(".language-link"));
          await page.waitForURL(origin + "/projects/polaris_project/?" + params + "#recording");
          await find('.trace-array [data-sensor="6"][aria-pressed="true"]').waitFor();
          assert.equal(await find(".trace-probe").inputValue(), "213");
        }
        if (id === "results" && project === "dualstrike") {
          assert.match(await find(".result-citation").getAttribute("href"), /#page=13$/);
          await activate(find('.keyboard-strip [data-board="4"]'));
          await activate(find(".keyboard-tests button").nth(1));
          assert.equal(await find(".keyboard-notes").isVisible(), false);
          assert.match(await find(".keyboard-scope").innerText(), /not in this test|未纳入/);
          await activate(find('.keyboard-strip [data-board="1"]'));
          assert.equal(await find(".keyboard-notes strong:visible").innerText(), "99.41%");
          assert.match(await find(".result-citation").getAttribute("href"), /#page=10$/);
          await activate(find('.ex-views [aria-controls="ex-tour"]'));
          await activate(find(".tour-parts button").nth(1));
          await activate(find(".language-link"));
          await page.waitForURL((u) => u.hash === "#ex-tour" && u.searchParams.get("board") === "1");
          await find('.tour-parts [aria-pressed="true"]').waitFor();
          const toolbar = await find(".ex-head").boundingBox();
          const nav = await find("#navbar").boundingBox();
          assert.ok(toolbar.y >= nav.y + nav.height, "Panel controls hidden after language change");
          await activate(find('.ex-views [aria-controls="results"]'));
          assert.equal(await find(".keyboard-notes strong:visible").innerText(), "99.41%");
        }
        if (id === "interactive" && project === "metro") {
          await activate(find('.ex-views [aria-controls="ex-model"]'));
          await find("#ex-model .ex-bar input").press("End");
          assert.match(await find(".ex-meter span").innerText(), /^(Left|左转)$/);
          await activate(find('.ex-views [aria-controls="interactive"]'));
          assert.equal(await find(".arrow-controls [aria-pressed=true]").getAttribute("data-arrow"), "1");
        }
        if (id === "injection") {
          const canvas = find("#injection canvas");
          const { width, height } = await canvas.boundingBox();
          const choices = find("#injection .ex-choices button");
          for (const [y, mode] of [
            [0.78, 0],
            [0.22, 1],
          ]) {
            const position = { x: width * 0.32, y: height * y };
            if (phone) await canvas.tap({ position });
            else await canvas.click({ position });
            assert.equal(await choices.nth(mode).getAttribute("aria-pressed"), "true");
            assert.equal(await find("#injection .ex-bar input").inputValue(), "1000");
          }
          await activate(choices.nth(2));
          assert.match(await canvas.getAttribute("aria-label"), /inferred K|推断出按键/);
          await find("#injection .ex-bar input").press("ArrowLeft");
          await activate(find(".language-link"));
          await page.waitForURL((u) => u.hash === "#injection" && u.search === "?event=listening&frame=999");
          await find("#injection .ex-share").waitFor();
          assert.equal(await choices.nth(2).getAttribute("aria-pressed"), "true");
          assert.equal(await find("#injection .ex-bar input").inputValue(), "999");
        }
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
    await checkObservatory(page, base, phone);
    assert.deepEqual(errors, []);
    console.log(base, width + "px", "4 observatory scenes,", demos.length + " figures,", entries.length + (phone ? " fixed views" : " models"), "OK");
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
    await page.goto(origin + "/zh/projects/observatory/");
    assert.equal(await page.locator(".stage-still:visible").count(), 4);
    assert.equal(await page.locator(".stage-controls:visible").count(), 0);
    assert.equal(await page.locator(".stage-resources a[href$='.pdf']").count(), 4);
    const trials = await page.locator(".stage-source").evaluateAll((links) => links.map((a) => a.href));
    assert.equal(trials.length, 4);
    for (const link of trials) {
      await page.goto(link);
      const result = page.locator(".study-result");
      assert.equal("#" + (await result.getAttribute("id")), new URL(link).hash);
      assert.equal(await result.locator(".result-citation").isVisible(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    }
    console.log("Navigation, abstract, BibTeX, observatory and measured results without JavaScript OK");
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
