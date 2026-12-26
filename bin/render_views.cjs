// Seven fixed-angle views per publication let the same part and separation
// links work in a browser that cannot run WebGL. Capture the site's actual
// renderer, cameras and DOM controls. A normal deployment uses the WebPs.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "../_site");
const out = path.resolve(process.env.VIEW_OUTPUT || path.join(__dirname, "../assets/research/views"));
const wanted = process.argv.slice(2);

async function render() {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium" });
  try {
    const page = await browser.newPage({ viewport: { width: 1320, height: 880 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      const file = path.resolve(root, "." + decodeURIComponent(url.pathname) + (url.pathname.endsWith("/") ? "index.html" : ""));
      if (url.origin !== "http://preview.localhost" || !file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
      return route.fulfill({ path: file });
    });
    await page.goto("http://preview.localhost/publications/?view=gallery");
    // Use a 3:2 stage regardless of the host window or available display.
    await page.addStyleTag({ content: ".plate-viewer .plate-stage{width:900px;height:600px;max-height:none}" });
    const entries = await page.locator(".plate-launch").evaluateAll((links) => links.map((a) => a.dataset.plate));
    if (!entries.length || wanted.some((id) => !entries.includes(id))) throw new Error("Check the build and model names.");
    for (const id of entries) {
      if (wanted.length && !wanted.includes(id)) continue;
      await page.locator('[data-plate="' + id + '"]').evaluate((b) => b.click());
      await page.locator(".plate-wait").waitFor({ state: "hidden" });
      if (!(await page.locator(".plate-stage.live").count())) throw new Error("WebGL unavailable for " + id);
      // Keep one renderer and one camera path. Capture on the frame scheduled
      // by the buttons, before the browser clears the WebGL backing surface.
      for (const split of [false, true]) {
        for (const part of split ? [0, 1, 2, 3] : [1, 2, 3]) {
          const label = id + "-" + part + (split ? "-split" : "") + ".webp";
          const pixels = await page.evaluate(
            async ({ part, split }) => {
              const viewer = document.querySelector(".plate-viewer");
              const image = viewer.querySelector("canvas");
              const layers = viewer.querySelector('[data-act="separate"]');
              if (split !== (layers.getAttribute("aria-pressed") === "true")) layers.click();
              if (part) viewer.querySelector('[data-piece="' + part + '"]').click();
              else viewer.querySelector('.plate-pieces [aria-pressed="true"]')?.click();
              await new Promise(requestAnimationFrame);
              const canvas = document.createElement("canvas");
              canvas.width = 1152;
              canvas.height = 768;
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              ctx.imageSmoothingQuality = "high";
              ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
              const values = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
              const colors = new Set();
              for (let i = 0; i < values.length; i += 164) colors.add((values[i] << 16) | (values[i + 1] << 8) | values[i + 2]);
              if (colors.size < 100 || !image.width || image.width * 2 !== image.height * 3) throw new Error("Unrendered frame");
              const url = canvas.toDataURL("image/webp", 0.91);
              if (!url.startsWith("data:image/webp;")) throw new Error("WebP encoding unavailable");
              return url.split(",")[1];
            },
            { part, split }
          );
          fs.writeFileSync(path.join(out, label), Buffer.from(pixels, "base64"));
          console.log(label);
        }
      }
      await page.locator('[data-act="close"]').evaluate((b) => b.click());
      await page.waitForFunction(() => !document.documentElement.classList.contains("plate-open"));
    }
    if (errors.length) throw new Error(errors.join("\n"));
  } finally {
    await browser.close();
  }
}
render().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
