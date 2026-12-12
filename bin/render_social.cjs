// Run after a Jekyll build with Node, Playwright, Chromium and Open Sans.
// The checked-in cards are ordinary images, so Pages doesn't need a browser.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const mark = read("assets/icons/field-mark.svg");
const target = path.join(root, "assets/social");
const styles = `
  *{box-sizing:border-box}
  body{margin:0;position:relative;width:1200px;height:630px;overflow:hidden;background:var(--bg);color:#f3fdf9;font-family:'Open Sans',Arial,sans-serif;}
  header,footer{position:absolute;left:65px;right:65px;display:flex;align-items:center;gap:18px;z-index:1;}
  header{top:48px;font-weight:600;font-size:32px;letter-spacing:-1px}
  header svg{width:59px;color:var(--accent)}
  footer{bottom:51px;font-size:24px;letter-spacing:.2px;font-weight:500}
  footer:before{content:'';width:34px;height:3px;background:var(--accent)}
  article{position:absolute;top:50%;transform:translateY(-50%);left:65px;width:510px}
  h1{font-size:94px;letter-spacing:-5.2px;line-height:1.13;margin:12px 0 21px;font-weight:700}
  h2{color:var(--accent);letter-spacing:.2px;font-size:30px;margin:0;font-weight:600}
  p{font-size:32px;line-height:1.4;letter-spacing:-.8px;margin:0;text-wrap:balance;max-width:475px}
  .art{position:absolute;right:-256px;top:0;width:1260px;height:630px;object-fit:cover;mask-image:linear-gradient(90deg,transparent 16%,rgba(0,0,0,.24) 27%,#000 47%);}
  .paper{background:radial-gradient(#14858025 1px,transparent 1.5px) 0 0 / 20px 20px,#f2fbf7;color:#113932;--accent:#007361;--sea:var(--accent);--sketch-top:#effbf8;--sketch-side:#bce4da}
  .paper h1{position:absolute;top:140px;left:65px;z-index:1;font-size:83px;letter-spacing:-4.2px;}
  .paper .trajectory-lines{position:absolute;width:1200px;height:200px;top:288px;left:0;color:var(--sea)}
  .paper .sketches{display:flex;position:absolute;left:0;top:292px;width:100%;justify-content:space-around;color:var(--sea)}
  .trajectory-sketch{width:297px;stroke-width:1.35}
  .wave{height:182px;width:1100px;position:absolute;top:302px;left:50px;}
`;
async function render() {
  fs.mkdirSync(target, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    const index = read("_site/projects/index.html");
    const data = await p.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      return {
        brand: doc.querySelector(".navbar-brand strong,.navbar-brand .font-weight-bold").textContent.trim(),
        lines: doc.querySelector(".trajectory-lines").outerHTML,
        sketches: [...doc.querySelectorAll(".trajectory-sketch")].map((v) => v.outerHTML).join(""),
      };
    }, index);
    async function card(name, content, footer, colors) {
      await p.setContent(
        `<!doctype html><meta charset="utf-8"><style>${styles}</style><body class="${colors ? "" : "paper"}" style="--bg:${colors?.[0] || ""};${
          colors ? "--accent:" + colors[1] : ""
        }"><header>${mark}${data.brand}</header>${content}<footer>${footer}</footer></body>`
      );
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((i) => i.decode()));
      });
      await p.screenshot({ path: path.join(target, name + ".jpg"), type: "jpeg", quality: 93 });
    }
    const palette = {
      maglens: ["#092f2f", "#8ee8cb"],
      dualstrike: ["#38261f", "#ffc68b"],
      polaris: ["#101b40", "#9ddff9"],
      metro: ["#142f43", "#ace5f6"],
    };
    for (const [name, colors] of Object.entries(palette)) {
      const hero = await p.evaluate(
        (html) => {
          const doc = new DOMParser().parseFromString(html, "text/html");
          return {
            venue: doc.querySelector(".study-venue").textContent,
            title: doc.querySelector(".study-intro h1").textContent,
            tagline: doc.querySelector(".study-tagline").textContent,
          };
        },
        read("_site/projects/" + name + "_project/index.html")
      );
      const file = name + (name === "maglens" ? "" : "-poster") + ".webp";
      const src = fs.readFileSync(path.join(root, "assets/research/covers", file)).toString("base64");
      await card(
        name,
        `<img class="art" src="data:image/webp;base64,${src}"><article><h2>${hero.venue}</h2><h1>${hero.title}</h1><p>${hero.tagline}</p></article>`,
        "wjk5117.github.io",
        colors
      );
    }
    await card(
      "projects",
      `<h1>Research projects</h1>${data.lines}<div class="sketches">${data.sketches}</div>`,
      "Magnetic sensing for vehicles, robots and infrastructure"
    );
    const waves = Array.from(
      { length: 16 },
      (_, i) => `<path d="M0 90 C150 ${-80 + i * 20} 275 ${300 - i * 18} 460 90 S800 ${-150 + i * 17} 1100 100" opacity="${0.23 + i / 24}"/>`
    ).join("");
    await card(
      "publications",
      `<h1>Publications</h1><svg class="wave" viewBox="0 0 1100 180" fill="none" stroke="#007361" stroke-width="2" overflow="visible">${waves}</svg>`,
      "Wireless sensing, mobile robotics and AIoT"
    );
  } finally {
    await b.close();
  }
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
