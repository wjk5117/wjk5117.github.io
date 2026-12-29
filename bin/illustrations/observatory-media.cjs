// Run after producing the transparent devices and terrain layers. Uses the
// live painter and no network. Give a staging directory as the first argument.
const { chromium } = require("playwright");
const { readFileSync, writeFileSync, mkdirSync } = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "../..");
const media = path.join(root, "assets/research/observatory");
const out = path.resolve(process.argv[2] || "/tmp/magnetic-observatory");
mkdirSync(out, { recursive: true });
const save = (name, url) => writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
const readImage = (name) => "data:image/webp;base64," + readFileSync(path.join(media, name + ".webp")).toString("base64");

async function covers(page) {
  await page.setViewportSize({ width: 960, height: 400 });
  await page.setContent(
    '<style>*{margin:0}canvas{width:100%;height:100%;display:block}</style><canvas class="observatory-field"></canvas><button class="observatory-reverse"></button>'
  );
  await page.addScriptTag({ path: path.join(root, "assets/js/observatory-field.js") });
  await page.waitForSelector(".observatory-field.ready");
  const font = "data:font/woff2;base64," + readFileSync(path.join(root, "assets/fonts/roboto/roboto-latin-wght-normal.woff2")).toString("base64");
  const result = await page.evaluate(async (url) => {
    const face = new FontFace("Roboto", "url(" + url + ")", { weight: "100 900" });
    document.fonts.add(await face.load());
    const c = document.createElement("canvas");
    const g = c.getContext("2d");
    const field = document.querySelector(".observatory-field");
    c.width = 960;
    c.height = 400;
    g.fillStyle = "#091025";
    g.fillRect(0, 0, 960, 400);
    g.drawImage(field, 0, 0, 960, 400);
    const thumbnail = c.toDataURL("image/webp", 0.9);
    c.width = 1200;
    c.height = 630;
    function card(chinese) {
      g.fillStyle = "#090f22";
      g.fillRect(0, 0, 1200, 630);
      g.drawImage(field, -48, -29, 1296, 540);
      const tint = g.createLinearGradient(0, 304, 0, 515);
      tint.addColorStop(0, "#090f2200");
      tint.addColorStop(1, "#090f22");
      g.fillStyle = tint;
      g.fillRect(0, 304, 1200, 326);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.font = chinese ? '700 81px "Noto Sans CJK SC"' : "540 82px Roboto";
      g.fillText(chinese ? "磁场观测站" : "Magnetic Observatory", 600, 517);
      g.fillStyle = "#b5cdef";
      g.font = chinese ? '400 27px "Noto Sans CJK SC"' : "400 29px Roboto";
      g.fillText(
        chinese ? "王纪科   /   面向移动智能与机器人的磁感知研究" : "Jike Wang   /   Magnetic sensing for mobile intelligence and robotics",
        600,
        579
      );
      return c.toDataURL("image/jpeg", 0.94);
    }
    return [thumbnail, card(false), card(true)];
  }, font);
  ["field.webp", "observatory.jpg", "zh-observatory.jpg"].forEach((name, i) => save(name, result[i]));
}

async function stages(page) {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.setContent('<canvas width="960" height="600"></canvas>');
  await page.addScriptTag({ path: path.join(root, "assets/js/field-dualstrike.js") });
  await page.addScriptTag({ path: path.join(root, "assets/js/observatory-painter.js") });
  const codes = [...readFileSync(path.join(root, "_projects/metro_project.md"), "utf8").matchAll(/poles: ([NS]{3})/g)].map((m) => m[1]);
  assert.equal(codes.length, 3);
  const layers = ["road", "car", "lab", "robot", "scanner", "wall", "steel", "keyrow", "cap", "coil"];
  await page.evaluate(
    async ({ sources, codes }) => {
      const images = {};
      await Promise.all(
        Object.entries(sources).map(async ([layer, url]) => {
          const image = new Image();
          image.src = url;
          await image.decode();
          images[layer] = image;
        })
      );
      const c = document.querySelector("canvas");
      const g = c.getContext("2d", { alpha: false });
      window.compose = (id, options, film = false) => {
        const state = {
          p: 0,
          index: 0,
          mask: 0,
          sweep: 0,
          time: 0,
          mode: 0,
          images,
          id,
          view: ObservatoryPainter.projection(id),
          ...options,
        };
        Object.assign(state, ObservatoryPainter.sample(state));
        ObservatoryPainter.draw(g, state);
        if (!film) return c.toDataURL("image/webp", 0.87);
        const { mode, detected } = state;
        g.fillStyle = "#081325e8";
        g.beginPath();
        g.roundRect(30, 27, 307, 67, 20);
        g.fill();
        g.fillStyle = "#f7fbff";
        g.textBaseline = "middle";
        g.textAlign = "left";
        g.font = "bold 22px sans-serif";
        g.fillText("METRO", 50, 62);
        g.font = "bold 20px sans-serif";
        g.textAlign = "center";
        for (let i = 0; i < 3; i++) {
          g.fillStyle = detected[i] ? "#ffca79" : "#314055";
          g.beginPath();
          g.roundRect(148 + i * 41, 42, 34, 37, 7);
          g.fill();
          g.fillStyle = detected[i] ? "#0a1428" : "#596884";
          g.fillText(detected[i] ? codes[mode][i] : "·", 165 + i * 41, 62);
        }
        if (detected[2]) {
          g.strokeStyle = "#ffca79";
          g.lineCap = "round";
          g.lineJoin = "round";
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(295, 76);
          if (mode === 1) {
            g.lineTo(295, 56);
            g.lineTo(281, 56);
            g.moveTo(289, 48);
            g.lineTo(281, 56);
            g.lineTo(289, 64);
          } else {
            g.lineTo(295, 45);
            g.moveTo(286, 54);
            g.lineTo(295, 45);
            g.lineTo(304, 54);
            if (mode === 2) {
              g.moveTo(295, 62);
              g.lineTo(313, 62);
              g.moveTo(307, 56);
              g.lineTo(313, 62);
              g.lineTo(307, 68);
            }
          }
          g.stroke();
        }
        return c.toDataURL("image/jpeg", 0.95);
      };
    },
    { sources: Object.fromEntries(layers.map((name) => [name, readImage(name)])), codes }
  );
  const stills = {
    metro: { p: 0.156, time: 2 },
    polaris: { mode: 45, p: 0.139 },
    maglens: { mask: 79, index: 5, sweep: 0.76, playing: true },
    dualstrike: { p: 0.91, poster: true },
  };
  for (const [id, settings] of Object.entries(stills)) {
    save(id + "-still.webp", await page.evaluate(([id, s]) => window.compose(id, s), [id, settings]));
  }
  // Use the same undistorted view as the project model (16:9 inset
  // within the Observatory's 16:10 canvas). No language-specific labels.
  const injection = await page.evaluate(() => {
    const source = document.querySelector("canvas");
    function preview(steps, width, quality) {
      const sheet = document.createElement("canvas");
      sheet.width = steps.length * width;
      sheet.height = (9 * width) / 16;
      const g = sheet.getContext("2d");
      g.imageSmoothingQuality = "high";
      steps.forEach((p, index) => {
        window.compose("dualstrike", { p, poster: true });
        g.drawImage(source, 0, 30, 960, 540, index * width, 0, width, sheet.height);
      });
      return sheet.toDataURL("image/webp", quality);
    }
    return [preview([0.91], 768, 0.92), preview([0, 0.15, 0.23, 0.34, 0.47, 0.55, 0.66, 0.91], 512, 0.87)];
  });
  save("dualstrike-injection.webp", injection[0]);
  save("dualstrike-injection-steps.webp", injection[1]);
  if (process.argv.includes("--stills")) return;
  const fps = 24;
  const encoder = spawn(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-r",
      String(fps),
      "-vcodec",
      "mjpeg",
      "-i",
      "pipe:0",
      "-an",
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "21",
      "-movflags",
      "+faststart",
      path.join(out, "metro.mp4"),
    ],
    { stdio: ["pipe", "ignore", "inherit"] }
  );
  const completion = once(encoder, "close");
  for (let f = 0; f < fps * 18; f++) {
    const time = f / fps;
    const frame = await page.evaluate(
      (t) => window.compose("metro", { mode: Math.floor(t / 6), p: Math.min(1, (t % 6) / 4.83), time: t }, true),
      time
    );
    if (!encoder.stdin.write(Buffer.from(frame.split(",")[1], "base64"))) await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  assert.equal((await completion)[0], 0);
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    await covers(await browser.newPage({ deviceScaleFactor: 1.6 }));
    await stages(await browser.newPage());
    console.log("Rendered field, sharing cards and scenes in", out);
  } finally {
    await browser.close();
  }
})();
