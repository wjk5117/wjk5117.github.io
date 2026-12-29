// Render the English and Chinese Open Graph cards after a Jekyll build.
// Requires Playwright, Chromium and Noto Sans CJK SC. All assets are local.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const uri = (f, type = "image/webp") => "data:" + type + ";base64," + fs.readFileSync(path.join(root, f)).toString("base64");
const target = process.env.CARD_OUTPUT || path.join(root, "assets/social");
const magnet = read("assets/icons/field-mark.svg");
const portrait = read("assets/js/field-portrait.js");
const face = uri("assets/fonts/roboto/roboto-latin-wght-normal.woff2", "font/woff2");
const cards = {
  maglens: ["#092f2f", "#93edd2", "Mapping steel bars<br>inside concrete", "不凿开混凝土，<br>也能看清墙里的钢筋"],
  dualstrike: ["#31211c", "#ffbe85", "Can a keyboard register a press when the key stays still?", "键帽没动，键盘为何<br>还会记录一次输入？"],
  polaris: ["#0f1b3b", "#99d8ff", "Magnetic landmarks for mobile robots", "用磁性地标校正<br>机器人的位置和航向"],
  metro: ["#122d41", "#afe5ff", "Reading road markings<br>under snow", "积雪遮住标线，<br>汽车仍能读出方向"],
};
const styles = `
  @font-face{font-family:Roboto;src:url(${face}) format('woff2');font-weight:100 900}
  *{box-sizing:border-box}
  body{margin:0;position:relative;width:1200px;height:630px;overflow:hidden;background:var(--bg);color:#f5fbfc;font-family:Roboto,'Noto Sans CJK SC',sans-serif;--base:#f5fbfc}
  header,footer{position:absolute;left:64px;right:64px;display:flex;align-items:center;gap:17px;z-index:1}
  header{top:47px;font-weight:650;font-size:32px;letter-spacing:-.6px}
  header svg{width:58px}
  header .flux{stroke:var(--accent)}
  header .pole{stroke:var(--bg)}
  footer{bottom:48px;font-size:26px;letter-spacing:.15px;font-weight:460}
  footer:before{content:'';width:32px;height:3px;background:var(--accent)}
  article{position:absolute;top:50%;transform:translateY(-50%);left:65px;width:510px}
  h1{font-size:99px;letter-spacing:-4.7px;line-height:1.1;margin:12px 0 21px;font-weight:730}
  h2{color:var(--accent);letter-spacing:.1px;font-size:32px;margin:0;font-weight:570}
  p{font-size:34px;line-height:1.37;letter-spacing:-.46px;margin:0;text-wrap:balance;max-width:459px}
  :lang(zh-Hans) p{font-weight:500;letter-spacing:0;line-height:1.54;max-width:417px}
  .art{position:absolute;right:-264px;top:0;width:1260px;height:630px;object-fit:cover;mask-image:linear-gradient(90deg,transparent 15%,rgba(0,0,0,.08) 23%,rgba(0,0,0,.74) 40%,#000 49%)}
  .polaris .art{right:-237px}
  .dualstrike p{max-width:425px;font-size:32px}
  .paper{background:radial-gradient(#14858028 1px,transparent 1.5px) 0 0 / 20px 20px,var(--bg);color:#113932;--sea:var(--accent);--sketch-top:#effbf8;--sketch-side:#bce4da;--ink:currentColor;--wash:#d4eee7}
  .paper h1{position:absolute;top:139px;left:64px;z-index:1;font-size:89px;letter-spacing:-4.2px}
  .paper:lang(zh-Hans) h1{font-size:79px;letter-spacing:-1px;top:128px}
  .trajectory-lines{position:absolute;width:1200px;height:200px;top:282px;left:0;color:var(--sea)}
  .sketches{display:flex;position:absolute;left:0;top:278px;width:100%;justify-content:space-around;color:var(--sea)}
  .trajectory-sketch{width:302px;stroke-width:1.35}
  .strip{display:flex;gap:16px;position:absolute;left:64px;right:64px;top:294px;align-items:center}
  .strip img{width:256px;height:182px;border-radius:17px;object-fit:cover}
  .strip div{font-size:22px;letter-spacing:-.2px;font-weight:530;line-height:1.8}
  .experiments .strip{top:307px}
  .experiments .strip img{height:150px;box-shadow:0 7px 18px #082c231b}
  .experiments .strip div{font-size:22px;font-weight:530}
  .experiments h1{font-size:82px}
  .news .wave{height:230px;width:1100px;position:absolute;top:273px;left:50px;overflow:visible}
  .news .wave circle{fill:var(--sea);stroke:#fff;stroke-width:5}
  .field-portrait{position:absolute;display:grid;place-items:center;right:3px;top:50%;transform:translateY(-50%);width:603px}
  .field-portrait>*{grid-area:1/1}
  .field-portrait canvas{width:100%}
  .field-portrait img{position:relative;width:58.5%;border:1px solid #7680af55;border-radius:50%;box-shadow:0 0 0 5px var(--bg),0 12px 50px #2d278126}
  .identity article{width:560px}
  .identity p{max-width:540px;font-size:33px;line-height:1.47}
  .identity h1{margin:18px 0 23px;font-size:101px;letter-spacing:-4.7px}
  .identity:lang(zh-Hans) h1{letter-spacing:0}
  .identity header span{font-size:28px;font-weight:500}
  .profile{color:#15282c}
  .cv{background:radial-gradient(circle at 80% 50%,#282644,#141927 59%)}
  .cv h1{font-size:85px}
  .cv h2{color:#acb9ff}
  .identity:lang(zh-Hans) p{font-weight:440}
`;

async function render() {
  fs.mkdirSync(target, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    const parser = await b.newPage();
    const data = await parser.evaluate((html) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      return {
        lines: doc.querySelector(".trajectory-lines").outerHTML,
        sketches: [...doc.querySelectorAll(".trajectory-sketch")].map((s) => s.outerHTML).join(""),
        venues: Object.fromEntries(
          [...doc.querySelectorAll(".work-entry")].map((a) => [
            a.getAttribute("href").split("/")[2].replace("_project", ""),
            a.querySelector(".work-venue").textContent.trim(),
          ])
        ),
        titles: Object.fromEntries(
          [...doc.querySelectorAll(".work-entry")].map((a) => [
            a.getAttribute("href").split("/")[2].replace("_project", ""),
            a.querySelector("h2").textContent.trim(),
          ])
        ),
        hostname: new URL(doc.querySelector("link[rel=canonical]").href).hostname,
      };
    }, read("_site/projects/index.html"));
    const identity = async (lang) =>
      parser.evaluate(
        (html) => {
          const doc = new DOMParser().parseFromString(html, "text/html");
          return {
            name: doc.querySelector(".home-name h1").firstChild.textContent.trim(),
            alternate: doc.querySelector(".home-name h1 span").textContent.trim(),
            role: doc.querySelector(".home-position").textContent.trim(),
            institution: doc.querySelector(".home-institution").textContent.trim(),
            photo: doc.querySelector(".field-portrait img").getAttribute("src").split("?")[0],
          };
        },
        read("_site/" + lang + "index.html")
      );
    for (const zh of [false, true]) {
      const person = await identity(zh ? "zh/" : "");
      const lang = zh ? "zh-Hans" : "en";
      const brand = person.name;
      const research = zh ? "无线感知、移动机器人与智能物联网" : "Wireless sensing, mobile robotics and AIoT";
      async function renderCard(
        name,
        content,
        { footer = data.hostname, bg = "#f3faf8", accent = "#006d60", kind = "paper", byline = brand, photo = false } = {}
      ) {
        const p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
        const events = [];
        p.on("pageerror", (e) => events.push(e.message));
        try {
          await p.setContent(`<!doctype html><html lang="${lang}" data-theme="${
            name === "cv" ? "dark" : "light"
          }"><meta charset="utf-8"><style>${styles}</style>
       <body class="${kind} ${name}" style="--bg:${bg};--accent:${accent}"><header>${magnet}<span>${byline}</span></header>${content}<footer>${footer}</footer></body></html>`);
          if (photo) await p.addScriptTag({ content: portrait });
          await p.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all([...document.images].map((i) => i.decode()));
          });
          const problem = await p.evaluate(() => {
            const item = document.querySelector("article")?.getBoundingClientRect();
            if (item && (item.top < 112 || item.bottom > 527)) return "copy exceeds safe area";
            if (document.querySelector(".field-portrait") && !document.querySelector("canvas")) return "missing portrait";
            if (document.body.innerText.includes("undefined")) return "missing text";
          });
          if (problem || events.length) throw Error(name + " " + lang + " " + [problem, ...events].join(" "));
          const filename = (zh ? "zh-" : "") + name + ".jpg";
          await p.screenshot({ path: path.join(target, filename), type: "jpeg", quality: 94 });
          console.log(filename);
        } finally {
          await p.close();
        }
      }
      for (const [name, [bg, accent, en, cn]] of Object.entries(cards)) {
        const file = name + (name === "maglens" ? "" : "-poster") + ".webp";
        const src = uri("assets/research/covers/" + file);
        await renderCard(
          name,
          `<img class="art" src="${src}"><article><h2>${data.venues[name]}</h2><h1>${data.titles[name]}</h1><p>${zh ? cn : en}</p></article>`,
          { kind: "project", bg, accent }
        );
      }
      await renderCard("projects", `<h1>${zh ? "研究项目" : "Research projects"}</h1>${data.lines}<div class="sketches">${data.sketches}</div>`, {
        footer: zh ? "从磁性道路标线到建筑内部成像" : "Magnetic sensing for vehicles, robots and infrastructure",
      });
      const strip = ["maglens", "dualstrike", "polaris", "metro"]
        .map((id) => `<div><img src="${uri("assets/research/plates/" + id + "-th.webp")}">${data.titles[id]} · ${data.venues[id]}</div>`)
        .join("");
      await renderCard("publications", `<h1>${zh ? "研究论文" : "Publications"}</h1><div class="strip">${strip}</div>`, { footer: research });
      const demos = ["maglens-interactive", "dualstrike-injection", "polaris-headings", "metro-decoder"]
        .map((key) => {
          const id = key.split("-")[0];
          return `<div><img src="${uri("assets/research/previews/" + key + ".webp")}">${data.titles[id]}</div>`;
        })
        .join("");
      const index = await parser.evaluate(
        (html) => {
          const doc = new DOMParser().parseFromString(html, "text/html");
          return {
            title: doc.querySelector(".demo-index h1").textContent.trim(),
            projects: doc.querySelectorAll(".demo-set").length,
            figures: doc.querySelectorAll(".demo-tile").length,
          };
        },
        read(`_site/${zh ? "zh/" : ""}projects/experiments/index.html`)
      );
      await renderCard("experiments", `<h1>${index.title}</h1><div class="strip">${demos}</div>`, {
        footer: zh
          ? `${index.projects} 个项目 · ${index.figures} 张交互图表`
          : `${index.figures} interactive figures across ${index.projects} projects`,
      });
      const wave = Array.from(
        { length: 17 },
        (_, i) =>
          `<path d="M0 96 Q120 ${i * 13 - 17} 252 92 C392 ${260 - i * 16} 490 ${-99 + i * 20} 602 92 S942 ${-190 + 24 * i} 1100 93" opacity="${
            0.21 + i / 25
          }"/>`
      ).join("");
      await renderCard(
        "news",
        `<h1>${
          zh ? "学术动态" : "News"
        }</h1><svg class="wave" viewBox="0 0 1100 192" fill="none" stroke="#007361" stroke-width="2">${wave}<circle cx="252" cy="92" r="14"/><circle cx="602" cy="92" r="14"/><circle cx="1100" cy="93" r="14"/></svg>`,
        { footer: zh ? "学术报告、论文发表与近况" : "Talks, publications and recent updates" }
      );
      const picture = `<div class="field-portrait"><svg></svg><img src="${uri(person.photo, "image/jpeg")}"><button hidden></button></div>`;
      const title = zh ? "个人简历" : "Academic CV";
      await renderCard("profile", `${picture}<article><h2>${person.role}</h2><h1>${brand}</h1><p>${person.institution}</p></article>`, {
        photo: true,
        kind: "identity",
        bg: "#fff",
        footer: research,
        byline: person.alternate,
      });
      await renderCard("cv", `${picture}<article><h2>${brand}</h2><h1>${title}</h1><p>${person.role}<br>${person.institution}</p></article>`, {
        photo: true,
        kind: "identity",
        bg: "#141927",
        accent: "#adc5ff",
        byline: person.alternate,
      });
    }
  } finally {
    await b.close();
  }
}
render().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
