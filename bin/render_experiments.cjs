// Render small, language-independent filmstrips from the working figures in
// the built project pages. No remote content or production server is needed.
// Run after Jekyll. Pass one or more names on the command line to limit work.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "../_site");
const out = path.resolve(process.env.EXPERIMENT_OUTPUT || path.join(__dirname, "../assets/research/previews"));
const wanted = process.argv.slice(2);
const scenes = {
  "maglens-corrosion": [[0, 1, 2, 3, 4], 4],
  "maglens-interactive": [[92, 82, 72, 62, 52, 37, 18], 4],
  "maglens-results": [[0, 1, 2, 3], 2],
  "maglens-hardware": [[10, 23, 36, 49, 62, 75, 88, 100], 4],
  "maglens-overview": [[0, 1, 2, 3], 1],
  "dualstrike-defense": [[0, 20, 40, 60, 80, 100], 5],
  "dualstrike-results": [[0, 1, 2], 1],
  "polaris-headings": [[0, 1, 2, 3, 4], 1],
  "polaris-interactive": [[0, 1, 2, 3, 4, 5, 6, 7], 1],
  "polaris-recording": [[180, 202, 214, 223, 232, 241, 249, 260], 4],
  "metro-decoder": [[0, 14, 24, 35, 48, 59, 70, 88], 2],
  "metro-interactive": [[0, 1, 2], 1],
  "metro-results": [[0, 1, 2, 3, 4], 3],
};
const background = {
  maglens: "radial-gradient(ellipse at 55% 42%,#136460,#082b30)",
  dualstrike: "radial-gradient(ellipse at 50% 32%,#fff9ec,#e6cfb3)",
  polaris: "radial-gradient(ellipse at 60% 30%,#24386a,#0c1636)",
  metro: "radial-gradient(ellipse at 45% 40%,#315b77,#0a2335)",
};

const layout = `
#film{display:flex;align-items:center;justify-content:center;position:fixed;left:0;top:0;width:640px;height:360px;isolation:isolate;z-index:2147483600;overflow:hidden}
#film *{transition:none!important;animation:none!important;box-sizing:border-box}
#film img{max-width:none}
#film .scan-pair{width:628px;flex:none}
#film .scan-pair svg{max-width:none}
#film .scan-pair :is(span,strong,text){display:none}
#film .depth-elevation {flex: none;width: 468px}
#film .depth-elevation svg {width:100%;display:block}
#film .study-split{border-radius:0;width:100%;height:100%}
#film .study-handle {width:3px}
#film .study-handle i{width:66px;height:66px;font-size:38px}
#film .study-split .scan-photo{clip-path:none;width:var(--split);object-fit:cover;object-position:55% center}
#film .study-split .scan-result{left:auto;width:calc(100% - var(--split));object-fit:contain;object-position:center}
#film .bend-pair{width:100%;height:100%}
#film .bend-pair span{display:none}
#film .bend-pair>div{padding:0;align-content:center}
#film .bend-pair div div{width:84%;max-width:none}
#film .bend-pair img{max-width:100%}
#film .bend-photo{background-color:#f2f7f4}
#film .corrosion-photos{position:absolute;inset:0 auto 0 20px;width:221px;height:100%;gap:7px}
#film .corrosion-photos span{display:none}
#film .corrosion-photos div {border-radius:0;overflow:hidden}
#film .corrosion-photos svg{height:100%;transform:translateX(-50%) scale(1.24)}
#film .signal-time{position:absolute;top:33px;right:0;width:400px;text-align:center;color:#fff;font:500 40px Roboto}
#film .plot{width:296px;height:224px;position:absolute;right:48px;bottom:32px;overflow:visible;--tool:#ffd080;--image:#96fbeb}
#film .plot polyline{stroke-width:4.8px}
#film .plot path{stroke-width:1.6}
#film .defense-pair{width:93%;background:none;gap:6%;padding-top:60px}
#film .defense-pair>div{background:none;padding:0}
#film .defense-pair>div>:not(.shield-stack){display:none}
#film .shield-stack{margin:0 -6%}
#film .keyboard-strip{display:grid;width:100%;grid-template-columns:repeat(3,1fr);gap:27px 0;align-items:center;margin:0;border:0;padding-inline:18px}
#film .keyboard-strip span,#film .keyboard-strip .keyboard-all,#film .keyboard-strip b{display:none}
#film .keyboard-strip [data-board] img{width:92%}
#film .keyboard-strip [data-board]:not(.in-study) img{opacity:.6}
#film .keyboard-strip .in-study img{filter:drop-shadow(0 10px 7px #72502d7d);transform:translateY(-7%)}
#film .keyboard-strip [data-board]::after{content:'';display:block;width:19px;height:19px;border-radius:50%;margin:6px auto 0;background:#cab295;box-shadow:inset 0 2px 3px #67503675}
#film .keyboard-strip .in-study::after{background:#f46722;box-shadow:0 0 0 5px #e8652321,inset 0 3px 3px #a63907ad}
#film .disc-panel{width:100%;border-radius:0;overflow:visible}
#film .disc-panel>svg{display:block;width:100%;max-width:none}
#film .bearing-map{display:block;flex:none;width:100%;height:auto}
#film .road-view{position:absolute;top:0;left:-7px;width:394px;height:394px;mask-image:linear-gradient(90deg,#000 81%,transparent)}
#film .road-meter{position:absolute;right:111px;display:grid;gap:23px;background:linear-gradient(90deg,transparent calc(50% - 1px),#7996a6 50%,transparent calc(50% + 1px));}
#film .road-meter div{display:grid;place-items:center;border-radius:50%;color:white;background:#264961;width:62px;height:62px;font:600 33px Roboto;border:2px solid #a2c9dd}
#film .road-meter .on{color:#3c280a;background:#ffce73;box-shadow:0 0 0 9px #ffdf8133,0 0 48px #ffb54391;border-color:#fff5d7}
#film .clearance-elevation{flex:none;width:475px;max-width:none;transform:translate(-43px,0)}
#film .clearance-dimension{width:4px}
#film .clearance-label{font:500 37px Roboto;color:#ffdb8b;position:absolute;right:27px;bottom:43px}
#film .clearance-label::before{content:'';display:block;width:51px;border-top:2px dashed #ffeab8;position:absolute;right:106%;top:50%}
#film .arrow{flex:none;width:114px;height:114px;position:relative;display:grid;place-items:center;border-radius:50%;background:#193c50;color:#fff9c9;box-shadow:0 0 0 3px #ffbd65,0 0 0 14px #397398,0 0 0 15px #71acbe,0 0 0 41px #bbecff13,0 0 0 43px #9be4ed60}
#film .arrow svg{width:82px;height:82px}
#film .road-photo{position:absolute;top:0;left:-96px;width:500px;height:500px;object-fit:cover;mask-image:linear-gradient(to right,black 83%,transparent)}
`;

async function render() {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage({ viewport: { width: 1320, height: 865 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
    const issues = [];
    page.setDefaultTimeout(9000);
    page.on("pageerror", (err) => issues.push(err.message));
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      const file = path.resolve(root, "." + decodeURIComponent(url.pathname) + (url.pathname.endsWith("/") ? "index.html" : ""));
      if (url.origin !== "http://preview.localhost" || !file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
      return route.fulfill({ path: file });
    });
    let previous;
    for (const [name, [frames, still]] of Object.entries(scenes)) {
      const [project, chapter] = name.split("-");
      if (wanted.length && !wanted.includes(name) && !wanted.includes(project)) continue;
      if (previous !== project) {
        await page.goto("http://preview.localhost/projects/" + project + "_project/");
        await page.locator(".chapter-mode").click();
        await page.evaluate(async () => {
          document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager"));
          await Promise.all([...document.querySelectorAll(".study-body img,.study-lab img")].map((i) => i.decode()));
          await document.fonts.ready;
        });
        await page.addStyleTag({ content: layout });
        previous = project;
      }
      await page
        .locator("#" + chapter)
        .first()
        .scrollIntoViewIfNeeded();
      if (name === "maglens-corrosion") await page.waitForSelector(".corrosion-photos image[href]", { state: "attached" });
      const pictures = [];
      for (const state of frames) {
        await page.evaluate(capture, { name, state, back: background[project] });
        const data = await page.locator("#film").screenshot({ animations: "disabled" });
        pictures.push("data:image/png;base64," + data.toString("base64"));
        await page.locator("#film").evaluate((e) => e.remove());
      }
      const images = await page.evaluate(
        async ({ pictures, still }) => {
          const frames = await Promise.all(
            pictures.map(async (url) => {
              const i = new Image();
              i.src = url;
              await i.decode();
              return i;
            })
          );
          function sheet(series, w, quality) {
            const canvas = document.createElement("canvas");
            canvas.width = w * series.length;
            canvas.height = (w * 9) / 16;
            const ctx = canvas.getContext("2d");
            ctx.imageSmoothingQuality = "high";
            series.forEach((image, i) => ctx.drawImage(image, i * w, 0, w, canvas.height));
            return canvas.toDataURL("image/webp", quality).split(",")[1];
          }
          return [sheet([frames[still]], 768, 0.92), sheet(frames, 512, 0.87)];
        },
        { pictures, still }
      );
      fs.writeFileSync(path.join(out, name + ".webp"), Buffer.from(images[0], "base64"));
      fs.writeFileSync(path.join(out, name + "-steps.webp"), Buffer.from(images[1], "base64"));
      console.log(name, frames.length, still);
    }
    if (issues.length) throw new Error(issues.join("\n"));
  } finally {
    await browser.close();
  }
}

async function capture({ name, state, back }) {
  const q = (s) => document.querySelector(s);
  const items = (s) => [...document.querySelectorAll(s)];
  const f = document.createElement("div");
  f.id = "film";
  f.style.background = back;
  const clone = (s) => q(s).cloneNode(true);
  const control = (s, v = state) => {
    const el = q(s);
    el.value = v;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const tag = (cls, s) => {
    const node = document.createElement("div");
    node.className = cls;
    node.textContent = s;
    return node;
  };
  switch (name) {
    case "maglens-hardware":
      control(".scan-controls input");
      f.append(clone(".scan-pair"));
      break;
    case "maglens-overview": {
      items(".bend-options button")[state].click();
      const panel = q(".bend-panel:not([hidden])");
      f.className = "bend-panel";
      const pair = panel.querySelector(".bend-pair").cloneNode(true);
      pair.id = panel.id;
      f.append(pair);
      break;
    }
    case "maglens-results":
      items(".depth-choices button")[state].click();
      f.append(clone(".depth-elevation"));
      break;
    case "maglens-interactive":
      control(".study-split input");
      f.append(clone(".study-split"));
      break;
    case "maglens-corrosion": {
      control(".corrosion-probe");
      const chart = clone(".corrosion-chart svg");
      chart.classList.add("plot");
      const label = q(".corrosion-hours button[aria-pressed=true]").textContent;
      f.append(clone(".corrosion-photos"), chart, tag("signal-time", label));
      break;
    }
    case "dualstrike-defense":
      control(".shield-controls input");
      f.append(clone(".defense-pair"));
      break;
    case "dualstrike-results":
      items(".keyboard-tests button")[state].click();
      f.append(clone(".keyboard-strip"));
      break;
    case "polaris-headings": {
      items(".bearing-results button")[state].click();
      control(".bearing-scrub input", 21);
      const plan = clone(".bearing-plan svg");
      plan.classList.add("bearing-map");
      plan.setAttribute("viewBox", "-142 -3 824 463.5");
      for (const r of plan.querySelectorAll(":scope>rect")) {
        r.setAttribute("x", -142);
        r.setAttribute("y", -3);
        r.setAttribute("width", 824);
        r.setAttribute("height", 463.5);
      }
      f.append(plan);
      break;
    }
    case "polaris-interactive": {
      control(".magnet-angle");
      const panel = clone(".disc-panel");
      const caption = panel.querySelector('g[transform="translate(365 94)"]');
      caption.querySelector("g").remove();
      caption.setAttribute("transform", "translate(365 75)");
      const dial = panel.querySelector("svg");
      dial.setAttribute("viewBox", "-48 -7 656 369");
      for (const r of dial.querySelectorAll(":scope>rect")) {
        r.setAttribute("x", -48);
        r.setAttribute("y", -7);
        r.setAttribute("width", 656);
        r.setAttribute("height", 369);
      }
      caption.setAttribute("transform", "translate(395 81) scale(1.22)");
      f.append(panel);
      break;
    }
    case "polaris-recording": {
      control(".trace-probe");
      const colors = ["#92ffe7", "#ffd189", "#9dbfff"];
      const cursor = (state * 560) / 309;
      const lines = items(".trace-channel polyline")
        .map((line, i) => {
          const points = Array.from(line.points, (p) => [(p.x * 560) / 309, p.y * 0.69 + 14]);
          return (
            '<g transform="translate(0 ' +
            i * 101 +
            ')" stroke="' +
            colors[i] +
            '"><polyline points="' +
            points.join(" ") +
            '" stroke-width="3.3"/><circle cx="' +
            cursor +
            '" cy="' +
            points[state][1] +
            '" r="7" fill="' +
            colors[i] +
            '" stroke="#0c1738" stroke-width="2"/></g>'
          );
        })
        .join("");
      f.innerHTML =
        '<svg viewBox="0 0 640 360" fill="none" style="width:100%;height:100%"><defs><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M0 28V0H28" stroke="#abbeff" opacity=".2"/></pattern></defs><rect width="640" height="360" fill="url(#grid)"/><g transform="translate(40 28)"><rect y="0" width="18" height="304" rx="9" x="' +
        (cursor - 9) +
        '" fill="#ccddff" opacity=".1"/><path d="M' +
        cursor +
        ' 0v304" stroke="#e4f8ff" stroke-dasharray="4 3" stroke-width="2"/>' +
        lines +
        "</g></svg>";
      break;
    }
    case "metro-decoder": {
      control(".road-controls input");
      const road = clone(".road-view");
      const meter = tag("road-meter", "");
      const cells = items(".road-register b").reverse();
      for (const cell of cells) meter.append(tag(cell.classList.contains("filled") ? "on" : "", cell.textContent));
      f.append(road, meter);
      break;
    }
    case "metro-interactive": {
      const photo = items('.snow-trial[data-arrow="2"] img')[state].cloneNode(true);
      photo.className = "road-photo";
      const glyph = tag("arrow", "");
      glyph.style.left = "189px";
      glyph.append(clone(".arrow-controls button:last-child svg"));
      f.append(photo, glyph);
      break;
    }
    case "metro-results": {
      control(".clearance-probe");
      f.append(clone(".clearance-elevation"), tag("clearance-label", q(".clearance-adjust strong").textContent));
      break;
    }
    default:
      throw new Error("Unknown scene " + name);
  }
  document.body.append(f);
  await Promise.all(
    [...f.querySelectorAll("img,image")].map(async (e) => {
      if (e.tagName === "IMG") {
        e.loading = "eager";
        await e.decode();
      } else {
        const p = new Image();
        p.src = e.getAttribute("href");
        await p.decode();
      }
    })
  );
  await document.fonts.ready;
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
