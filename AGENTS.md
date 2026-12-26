# Jike Wang 的学术主页

站点 [wjk5117.github.io](https://wjk5117.github.io/) 使用 Jekyll 和 al-folio。默认用中文沟通，网站默认英文，简体中文版在 `/zh/`。保留现有排版和链接，除非任务涉及改版。

## 更新入口

- **首页与联系方式** — 编辑 `_pages/about.md`。头像在 `assets/img/`，社交链接在 `_data/socials.yml`。更新邮箱时一并核对网页版简历。
- **中文页面** — `_plugins/chinese.rb` 根据英文页生成中文版。更新英文文案时同步维护 `_data/zh/` 中对应的译文，按渲染后的英文文本匹配，合并多余空白。段落内用 `[1|中文链接文字]` 复用原段落第一个链接，依次类推。`pages.yml` 登记双语路径和页面描述，`papers.yml` 按 BibTeX 键维护中文题名与导读。保留英文原题、摘要、作者顺序和引用。检查两种语言的对应链接。
- **新闻** — 在 `_news/` 新建下一个编号的 `announcement_N.md`。参考相邻文件，使用实际日期和时区。简短消息用 `inline: true`，填写简洁的英文 title，核对首页、`/news/` 和 `/feed.xml`。
- **论文** — 编辑 `_bibliography/papers.bib`，先按 DOI 和标题查重。核对作者顺序、会议或期刊、年份和发表状态。论文文件放在 `assets/pdf/`，缩略图放在 `assets/img/publication_preview/`。项目的 `paper_key` 对应论文键，项目引用、论文列表和全站搜索都使用同一份文献数据。
- **首页精选** — `_includes/selected_papers.liquid` 逐项查询 `selected_order` 的 1 到 5。只设 `selected = {true}` 不会出现在首页。调整时保持序号唯一，核对首页顺序和完整论文页。
- **研究项目** — 编辑 `_projects/` 下的 Markdown。项目列表使用 `_pages/projects.md` 的分类，按 `importance` 升序排列。核对项目卡片和详情页。
- **交互演示** — 入口、标题、搜索词和推荐顺序在 `_data/quick_demos.yml`。调整章节锚点或参数时，一并检查 `assets/js/study-links.js` 与 `bin/check_interactions.cjs`。保留已分享链接，核对中英文切换后选中的数据和视图。引用实测数据时注明原始论文图号或数据文件，区分实测结果与原理示意。
- **研究配图** — `_data/plates.yml` 和 `_data/zh/plates.yml` 维护部件、视角和说明。三维模型、备用视图、演示封面和分享卡片的生成步骤见 [配图说明](bin/illustrations/README.md)。普通构建直接读取仓库里的成品。
- **简历** — 网页读取 `assets/json/resume.json`。下载文件由 `_pages/cv.md` 的 `cv_pdf` 指定，当前为 `assets/pdf/jikewang_cv_latest.pdf`。编辑同一份 JSON 后，更新 meta.lastModified，再用 `node bin/render_cv.cjs` 生成 PDF。该脚本使用 Playwright、Chromium、Open Sans 和 Noto Sans CJK SC，生成后逐页检查排版。说明本次更新了哪一版，保留下载链接的版本参数。

以用户提供的材料或可核实的公开记录为准。对尚未确认的录用信息、作者顺序和个人联系方式，不自行补写。留意新增论文是否还需要在新闻、首页或简历中展示。

## 本地检查与发布

先用 `git status -sb` 确认分支和已有改动。源码在 `main`，只修改源文件。保留现有改动，避免把生成目录 `_site/` 或依赖加入提交。

按部署工作流准备 Ruby 3.3、Bundler、ImageMagick（含 `convert`）、Node.js 和 Python 的 `nbconvert`。首次运行 `bundle install`。在仓库根目录运行以下检查。

```sh
JEKYLL_ENV=production bundle exec jekyll build
bundle exec ruby bin/check_site.rb
git diff --check
```

本地预览可用 `bundle exec jekyll serve`。涉及布局时检查桌面和手机宽度。报告修改的页面、检查结果和仍需核对的内容。

涉及演示、论文配图或搜索时，可以在构建后用 `node bin/check_interactions.cjs` 检查桌面和触屏操作。需要 Playwright 和支持 WebGL 2 的 Chromium，可用 `CHROMIUM` 指定浏览器路径。新增图标时，在完整构建后运行 `python3 bin/compact_icons.py` 更新字体子集（依赖 fonttools 和 brotli），再重新构建。部署流程会用 PurgeCSS 精简样式，检查动态组件时也要核对精简后的效果。

`.github/workflows/deploy.yml` 会在符合条件的改动进入 `main` 后构建并发布到 `gh-pages`。日常维护先在工作分支预览，按用户要求推送、合并或发布。发布后核对对应的 Actions 运行和线上页面。
