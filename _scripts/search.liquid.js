---
permalink: /assets/js/search-data.js
---
// Both the site dialog and the optional Distill layout share this index.
const ninja = document.querySelector('ninja-keys');
const searchChinese = document.documentElement.lang === 'zh-Hans';
const editionPrefix = searchChinese ? "/zh" : "";

// add the home and posts menu items
const searchEntries = [
  {%- for page in site.pages -%}
    {%- if page.permalink == '/' -%}{%- assign about_title = page.title | strip -%}{%- endif -%}
  {%- endfor -%}
  {
    id: "nav-{{ about_title | slugify }}",
    title: "{{ about_title | truncatewords: 13 }}",
    description: {{ site.description | jsonify }},
    section: "Navigation",
    href: editionPrefix + "{{ '/' | relative_url }}",
    handler: () => {
      window.location.href = editionPrefix + "{{ '/' | relative_url }}";
    },
  },
  {%- assign sorted_pages = site.pages | sort: "nav_order" -%}
  {%- for p in sorted_pages -%}
    {%- if p.nav and p.autogen == null -%}
      {%- if p.dropdown -%}
        {%- for child in p.children -%}
          {%- unless child.title == 'divider' -%}
            {
              {%- assign title = child.title | escape | strip -%}
              {%- if child.permalink contains "/blog/" -%}{%- assign url = "/blog/" -%} {%- else -%}{%- assign url = child.permalink -%}{%- endif -%}
              id: "dropdown-{{ title | slugify }}",
              title: "{{ title | truncatewords: 13 }}",
              description: "{{ child.description | strip_html | strip_newlines | escape | strip }}",
              section: "Dropdown",
              handler: () => {
                window.location.href = editionPrefix + "{{ url | relative_url }}";
              },
            },
          {%- endunless -%}
        {%- endfor -%}

      {%- else -%}
        {
          {%- assign title = p.title | escape | strip -%}
          {%- if p.permalink contains "/blog/" -%}{%- assign url = "/blog/" -%} {%- else -%}{%- assign url = p.url -%}{%- endif -%}
          id: "nav-{{ title | slugify }}",
          title: "{{ title | truncatewords: 13 }}",
          description: {{ p.meta_description | default: p.description | strip_html | strip | jsonify }},
          section: "Navigation",
          {%- if p.cv_pdf -%}
            {% assign cv_url = p.cv_pdf %}
            {% unless cv_url contains '://' %}
              {% assign cv_version = site.time | date: "%s" %}
              {% assign cv_url = cv_url | prepend: '/assets/pdf/' | relative_url | append: '?v=' | append: cv_version %}
            {% endunless %}
            resources: {pdf: {{ cv_url | jsonify }}},
          {%- endif -%}
          href: editionPrefix + "{{ url | relative_url }}",
          handler: () => {
            window.location.href = editionPrefix + "{{ url | relative_url }}";
          },
        },
      {%- endif -%}
    {%- endif -%}
  {%- endfor -%}
  {%- if site.posts_in_search -%}
    {%- for post in site.posts -%}
      {
        {%- assign title = post.title | escape | strip -%}
        id: "post-{{ title | slugify }}",
        {% if post.redirect == blank %}
          title: "{{ title | truncatewords: 13 }}",
        {% elsif post.redirect contains '://' %}
          title: '{{ title | truncatewords: 13 }} <svg width="1.2rem" height="1.2rem" top=".5rem" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="M17 13.5v6H5v-12h6m3-3h6v6m0-6-9 9" class="icon_svg-stroke" stroke="#999" stroke-width="1.5" fill="none" fill-rule="evenodd" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
        {% else %}
          title: "{{ title | truncatewords: 13 }}",
        {% endif %}
        description: "{{ post.description | strip_html | strip_newlines | escape | strip }}",
        section: "Posts",
        handler: () => {
          {% if post.redirect == blank %}
            window.location.href = editionPrefix + "{{ post.url | relative_url }}";
          {% elsif post.redirect contains '://' %}
            window.open("{{ post.redirect }}", "_blank");
          {% else %}
            window.location.href = editionPrefix + "{{ post.redirect | relative_url }}";
          {% endif %}
        },
      },
    {%- endfor -%}
  {%- endif -%}
  {
    id: "nav-experiments",
    title: searchChinese ? "交互图表索引" : "Interactive figure index",
    description: "interactive demos experiments figure index 互动演示 互动实验 交互图表索引 演示合集",
    section: "Navigation",
    href: editionPrefix + {{ "/projects/experiments/" | relative_url | jsonify }},
    handler() { window.location.href = this.href; },
  },
  {
    id: "nav-observatory",
    title: searchChinese ? "磁场观测站" : "Magnetic Observatory",
    description: "Magnetic Observatory magnetic sensing interactive tour 磁场观测站 磁感知 交互体验 互动导览",
    section: "Navigation",
    href: editionPrefix + {{ "/projects/observatory/" | relative_url | jsonify }},
    handler() { window.location.href = this.href; },
  },
  {
    id: "nav-gallery",
    title: searchChinese ? "论文三维图览" : "3D publication gallery",
    description: "3D models 3D gallery gallery figures illustrations 三维图览 3D模型 三维模型 论文插图",
    section: "Navigation",
    href: editionPrefix + {{ "/publications/?view=gallery" | relative_url | jsonify }},
    handler() { window.location.href = this.href; },
  },
  {
    id: "nav-background",
    title: searchChinese ? "个人简介" : "Background",
    description: "bio biography collaborators background experience 教育背景 个人简介 合作者 合作团队",
    section: "Navigation",
    href: editionPrefix + {{ "/#background" | relative_url | jsonify }},
    handler() { window.location.href = this.href; },
  },
  {%- assign projects = site.projects | sort: "importance" -%}
  {%- for item in projects -%}
    {
      id: "project-{{ item.short_title | slugify }}",
      title: {{ item.title | jsonify }},
      href: editionPrefix + {{ item.url | relative_url | jsonify }},
      art: {{ item.cover_scene | jsonify }},
      venue: {{ item.venue | jsonify }},
      description: {{ item.venue | append: " " | append: item.summary | jsonify }},
      section: "Projects",
      handler: () => { window.location.href = editionPrefix + {{ item.url | relative_url | jsonify }}; },
    },
    {%- assign demos = site.data.quick_demos[item.cover_scene] -%}
    {%- for example in demos -%}
      {
        id: "demo-{{ item.cover_scene }}-{{ example[0] }}",
        title: searchChinese ? {{ example[2] | jsonify }} : {{ example[1] | jsonify }},
        description: {{ example | join: " " | append: " " | append: item.short_title | append: " interactive demo experiment 互动演示" | jsonify }},
        venue: {{ item.short_title | jsonify }},
        {% assign preview_image = "/assets/research/previews/" | append: item.cover_scene | append: "-" | append: example[0] | append: ".webp" %}
        preview: {{ preview_image | relative_url | bust_file_cache | jsonify }},
        featured: {{ forloop.first }},
        section: searchChinese ? "互动演示" : "Experiment",
        href: editionPrefix + {{ item.url | relative_url | append: "#" | append: example[0] | jsonify }},
        handler() { window.location.href = this.href; },
      },
    {%- endfor -%}
  {%- endfor -%}
  {%- for pair in site.data.papers -%}
    {%- assign paper = pair[1] -%}
    {%- assign paper_key = pair[0] -%}
    {
      id: "paper-{{ pair[0] }}",
      title: {{ paper.title | append: " · " | append: paper.venue | jsonify }},
      href: editionPrefix + {{ "/publications/#" | append: pair[0] | relative_url | jsonify }},
      venue: {{ paper.venue | jsonify }},
      art: {{ site.data.plates[paper_key].id | jsonify }},
      name: {{ site.data.plates[paper_key].name | default: paper.title | jsonify }},
      resources: {{ paper.resources | jsonify }},
      description: {{ paper.venue | append: " " | append: paper.authors | append: " " | append: paper.publication | append: " " | append: paper.doi | jsonify }},
      section: "Publications",
      handler: () => { window.location.href = editionPrefix + {{ "/publications/#" | append: pair[0] | relative_url | jsonify }}; },
    },
  {%- endfor -%}
  {%- assign updates = site.news | sort: "date" | reverse -%}
  {%- for item in updates -%}
    {%- assign headline = site.data.news_titles_zh[item.title] | default: item.title -%}
    {
      id: "news-{{ item.slug }}",
      title: searchChinese ? {{ headline | jsonify }} : {{ item.title | jsonify }},
      description: {{ item.title | append: " " | append: headline | append: " " | append: item.kind | jsonify }},
      venue: "{{ item.date | date: "%Y.%m" }}",
      section: searchChinese ? "动态" : "News",
      href: editionPrefix + {{ "/news/#" | append: item.slug | relative_url | jsonify }},
      handler() { window.location.href = this.href; },
    },
  {%- endfor -%}
  {%- if site.socials_in_search -%}
    {%- for social in site.data.socials -%}
      {%- case social[0] -%}
        {%- when "acm_id" -%}
          {%- assign social_id = "social-acm" -%}
          {%- assign social_title = "ACM DL" -%}
          {%- capture social_url %}"https://dl.acm.org/profile/{{ social[1] }}/"{% endcapture -%}
        {%- when "arxiv_id" -%}
          {%- assign social_id = "social-arxiv" -%}
          {%- assign social_title = "arXiv" -%}
          {%- capture social_url %}"https://arxiv.org/a/{{ social[1] }}.html"{% endcapture -%}
        {%- when "blogger_url" -%}
          {%- assign social_id = "social-blogger" -%}
          {%- assign social_title = "Blogger" -%}
          {%- capture social_url %}"{{ social[1] }}"{% endcapture -%}
        {%- when "bluesky_url" -%}
          {%- assign social_id = "social-bluesky" -%}
          {%- assign social_title = "Bluesky" -%}
          {%- capture social_url %}"{{ social[1] }}"{% endcapture -%}
        {%- when "cv_pdf" -%}
          {%- assign social_id = "social-cv" -%}
          {%- assign social_title = "CV" -%}
          {%- capture social_url %}"{{ social[1] | relative_url }}"{% endcapture -%}
        {%- when "dblp_url" -%}
          {%- assign social_id = "social-dblp" -%}
          {%- assign social_title = "DBLP" -%}
          {%- capture social_url %}"{{ social[1] }}"{% endcapture -%}
        {%- when "discord_id" -%}
          {%- assign social_id = "social-discord" -%}
          {%- assign social_title = "Discord" -%}
          {%- capture social_url %}"https://discord.com/users/{{ social[1] }}"{% endcapture -%}
        {%- when "email" -%}
          {%- assign social_id = "social-email" -%}
          {%- assign social_title = "email" -%}
          {%- capture social_url %}"mailto:{{ social[1] | encode_email }}"{% endcapture -%}
        {%- when "facebook_id" -%}
          {%- assign social_id = "social-facebook" -%}
          {%- assign social_title = "Facebook" -%}
          {%- capture social_url %}"https://facebook.com/{{ social[1] }}"{% endcapture -%}
        {%- when "flickr_id" -%}
          {%- assign social_id = "social-flickr" -%}
          {%- assign social_title = "Flickr" -%}
          {%- capture social_url %}"https://www.flickr.com/{{ social[1] }}"{% endcapture -%}
        {%- when "github_username" -%}
          {%- assign social_id = "social-github" -%}
          {%- assign social_title = "GitHub" -%}
          {%- capture social_url %}"https://github.com/{{ social[1] }}"{% endcapture -%}
        {%- when "gitlab_username" -%}
          {%- assign social_id = "social-gitlab" -%}
          {%- assign social_title = "GitLab" -%}
          {%- capture social_url %}"https://gitlab.com/{{ social[1] }}"{% endcapture -%}
        {%- when "hal_id" -%}
          {%- assign social_id = "social-hal" -%}
          {%- assign social_title = "HAL" -%}
          {%- capture social_url %}"https://cv.hal.science/{{ social[1] }}"{% endcapture -%}
        {%- when "ieee_id" -%}
          {%- assign social_id = "social-ieee" -%}
          {%- assign social_title = "IEEE Xplore" -%}
          {%- capture social_url %}"https://ieeexplore.ieee.org/author/{{ social[1] }}/"{% endcapture -%}
        {%- when "inspirehep_id" -%}
          {%- assign social_id = "social-inspire" -%}
          {%- assign social_title = "Inspire HEP" -%}
          {%- capture social_url %}"https://inspirehep.net/authors/{{ social[1] }}"{% endcapture -%}
        {%- when "instagram_id" -%}
          {%- assign social_id = "social-instagram" -%}
          {%- assign social_title = "Instagram" -%}
          {%- capture social_url %}"https://instagram.com/{{ social[1] }}"{% endcapture -%}
        {%- when "kaggle_id" -%}
          {%- assign social_id = "social-kaggle" -%}
          {%- assign social_title = "Kaggle" -%}
          {%- capture social_url %}"https://www.kaggle.com/{{ social[1] }}"{% endcapture -%}
        {%- when "keybase_username" -%}
          {%- assign social_id = "social-keybase" -%}
          {%- assign social_title = "Keybase" -%}
          {%- capture social_url %}"https://keybase.io/{{ social[1] }}"{% endcapture -%}
        {%- when "lastfm_id" -%}
          {%- assign social_id = "social-lastfm" -%}
          {%- assign social_title = "Last FM" -%}
          {%- capture social_url %}"https://www.last.fm/user/{{ social[1] }}"{% endcapture -%}
        {%- when "lattes_id" -%}
          {%- assign social_id = "social-lattes" -%}
          {%- assign social_title = "Lattes" -%}
          {%- capture social_url %}"http://lattes.cnpq.br/{{ social[1] }}"{% endcapture -%}
        {%- when "leetcode_id" -%}
          {%- assign social_id = "social-leetcode" -%}
          {%- assign social_title = "LeetCode" -%}
          {%- capture social_url %}"https://leetcode.com/u/{{ social[1] }}/"{% endcapture -%}
        {%- when "linkedin_username" -%}
          {%- assign social_id = "social-linkedin" -%}
          {%- assign social_title = "LinkedIn" -%}
          {%- capture social_url %}"https://www.linkedin.com/in/{{ social[1] }}"{% endcapture -%}
        {%- when "mastodon_username" -%}
          {%- assign social_id = "social-mastodon" -%}
          {%- assign social_title = "Mastodon" -%}
          {%- capture social_url %}"https://{{ social[1] }}"{% endcapture -%}
        {%- when "medium_username" -%}
          {%- assign social_id = "social-medium" -%}
          {%- assign social_title = "Medium" -%}
          {%- capture social_url %}"https://medium.com/@{{ social[1] }}"{% endcapture -%}
        {%- when "orcid_id" -%}
          {%- assign social_id = "social-orcid" -%}
          {%- assign social_title = "ORCID" -%}
          {%- capture social_url %}"https://orcid.org/{{ social[1] }}"{% endcapture -%}
        {%- when "osf_id" -%}
          {%- assign social_id = "social-osf" -%}
          {%- assign social_title = "Open Science Framework" -%}
          {%- capture social_url %}"https://osf.io/{{ social[1] }}/"{% endcapture -%}
        {%- when "pinterest_id" -%}
          {%- assign social_id = "social-pinterest" -%}
          {%- assign social_title = "Pinterest" -%}
          {%- capture social_url %}"https://www.pinterest.com/{{ social[1] }}"{% endcapture -%}
        {%- when "publons_id" -%}
          {%- assign social_id = "social-publons" -%}
          {%- assign social_title = "Publons" -%}
          {%- capture social_url %}"https://publons.com/a/{{ social[1] }}/"{% endcapture -%}
        {%- when "quora_username" -%}
          {%- assign social_id = "social-quora" -%}
          {%- assign social_title = "Quora" -%}
          {%- capture social_url %}"https://www.quora.com/profile/{{ social[1] }}"{% endcapture -%}
        {%- when "research_gate_profile" -%}
          {%- assign social_id = "social-researchgate" -%}
          {%- assign social_title = "ResearchGate" -%}
          {%- capture social_url %}"https://www.researchgate.net/profile/{{ social[1] }}/"{% endcapture -%}
        {%- when "rss_icon" -%}
          {%- assign social_id = "social-rss" -%}
          {%- assign social_title = "RSS Feed" -%}
          {%- capture social_url %}"{{ site.baseurl }}/feed.xml"{% endcapture -%}
        {%- when "scholar_userid" -%}
          {%- assign social_id = "social-scholar" -%}
          {%- assign social_title = "Google Scholar" -%}
          {%- capture social_url %}"https://scholar.google.com/citations?user={{ social[1] }}"{% endcapture -%}
        {%- when "scopus_id" -%}
          {%- assign social_id = "social-scopus" -%}
          {%- assign social_title = "Scopus" -%}
          {%- capture social_url %}"https://www.scopus.com/authid/detail.uri?authorId={{ social[1] }}"{% endcapture -%}
        {%- when "semanticscholar_id" -%}
          {%- assign social_id = "social-semanticscholar" -%}
          {%- assign social_title = "Semantic Scholar" -%}
          {%- capture social_url %}"https://www.semanticscholar.org/author/{{ social[1] }}"{% endcapture -%}
        {%- when "spotify_id" -%}
          {%- assign social_id = "social-spotify" -%}
          {%- assign social_title = "Spotify" -%}
          {%- capture social_url %}"https://open.spotify.com/user/{{ social[1] }}"{% endcapture -%}
        {%- when "stackoverflow_id" -%}
          {%- assign social_id = "social-stackoverflow" -%}
          {%- assign social_title = "Stackoverflow" -%}
          {%- capture social_url %}"https://stackoverflow.com/users/{{ social[1] }}"{% endcapture -%}
        {%- when "strava_userid" -%}
          {%- assign social_id = "social-strava" -%}
          {%- assign social_title = "Strava" -%}
          {%- capture social_url %}"https://www.strava.com/athletes/{{ social[1] }}"{% endcapture -%}
        {%- when "telegram_username" -%}
          {%- assign social_id = "social-telegram" -%}
          {%- assign social_title = "telegram" -%}
          {%- capture social_url %}"https://telegram.me/{{ social[1] }}"{% endcapture -%}
        {%- when "unsplash_id" -%}
          {%- assign social_id = "social-unsplash" -%}
          {%- assign social_title = "Unsplash" -%}
          {%- capture social_url %}"https://unsplash.com/@{{ social[1] }}"{% endcapture -%}
        {%- comment -%}
        // check how to add wechat qr code
        {%- when "wechat_qr" -%}
          {%- assign social_id = "social-wechat" -%}
          {%- assign social_title = "WeChat" -%}
          {%- capture social_url %}"https://wechat.com/{{ social[1] }}"{% endcapture -%}
        {%- endcomment -%}
        {%- when "whatsapp_number" -%}
          {%- assign social_id = "social-whatsapp" -%}
          {%- assign social_title = "whatsapp" -%}
          {%- capture social_url %}"https://wa.me/{{ social[1] }}"{% endcapture -%}
        {%- when "wikidata_id" -%}
          {%- assign social_id = "social-wikidata" -%}
          {%- assign social_title = "Wikidata" -%}
          {%- capture social_url %}"https://www.wikidata.org/wiki/{{ social[1] }}"{% endcapture -%}
        {%- when "wikipedia_id" -%}
          {%- assign social_id = "social-wikipedia" -%}
          {%- assign social_title = "Wikipedia" -%}
          {%- capture social_url %}"https://wikipedia.org/wiki/User:{{ social[1] }}"{% endcapture -%}
        {%- when "work_url" -%}
          {%- assign social_id = "social-work" -%}
          {%- assign social_title = "Work" -%}
          {%- capture social_url %}"{{ social[1] }}"{% endcapture -%}
        {%- when "x_username" -%}
          {%- assign social_id = "social-x" -%}
          {%- assign social_title = "X" -%}
          {%- capture social_url %}"https://twitter.com/{{ social[1] }}"{% endcapture -%}
        {%- when "youtube_id" -%}
          {%- assign social_id = "social-youtube" -%}
          {%- assign social_title = "YouTube" -%}
          {%- capture social_url %}"https://youtube.com/@{{ social[1] }}"{% endcapture -%}
        {%- when "zotero_username" -%}
          {%- assign social_id = "social-zotero" -%}
          {%- assign social_title = "Zotero" -%}
          {%- capture social_url %}"https://www.zotero.org/{{ social[1] }}"{% endcapture -%}
        {%- else -%}
          {%- assign social_id = "social-" | append: social[0] -%}
          {%- assign social_title = social[0] | capitalize -%}
          {%- capture social_url %}"{{ social[1].url }}"{% endcapture -%}
      {%- endcase -%}
      {
        id: '{{ social_id }}',
        title: '{{ social_title }}',
        section: 'Socials',
        href: {{ social_url }},
        handler: () => {
          window.open({{ social_url }}, "_blank");
        },
      },
    {%- endfor -%}
  {%- endif -%}

  {%- comment -%}
  {%- if site.enable_darkmode -%}
    {
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },
  {%- endif -%}
  {%- endcomment -%}
];

{
  const sections = { Navigation: "导航", Projects: "研究项目", Publications: "论文", Socials: "联系方式" };
  const pages = {
    "nav-about": {{ site.data.zh.pages["/"] | jsonify }},
    {%- for item in site.pages -%}
      {%- if item.nav and site.data.zh.pages[item.url] -%}
        "nav-{{ item.title | slugify }}": {{ site.data.zh.pages[item.url] | jsonify }},
      {%- endif -%}
    {%- endfor -%}
    {%- for item in site.projects -%}
      "project-{{ item.short_title | slugify }}": {{ site.data.zh.pages[item.url] | jsonify }},
    {%- endfor -%}
  };
  const papers = {
    {%- for pair in site.data.zh.papers -%}
      "paper-{{ pair[0] }}": {{ pair[1] | jsonify }},
    {%- endfor -%}
  };
  for (const entry of searchEntries) {
    const page = pages[entry.id];
    const paper = papers[entry.id];
    if (entry.id === "nav-about") entry.description = "Jike Wang 王纪科 Singapore Management University SMU 新加坡管理大学 about me homepage 个人主页 关于我";
    if (entry.venue) entry.description += " " + entry.venue.replace(/\s+20(?=\d{2}$)/, "");
    if (entry.id === "nav-cv") entry.description += " resume curriculum vitae profile 简历 履历";
    if (entry.id === "social-email") {
      entry.description = "email e-mail contact 联系方式 电子邮箱 邮件";
      entry.title = decodeURIComponent(entry.href.slice(7));
    }
    if (!searchChinese) {
      if (page) entry.description += " " + page.title + " " + (entry.art ? page.description : "");
      if (paper) entry.description += " 王纪科 " + paper.title + " " + paper.summary;
      continue;
    }
    entry.section = sections[entry.section] || entry.section;
    if (page) {
      // A general navigation result should not outrank a topic-specific match.
      entry.description = entry.title + " " + entry.description + (entry.id.startsWith("project-") ? " " + page.description : "");
      entry.title = page.title;
    }
    if (paper) {
      entry.description = entry.title + " " + entry.description + " 王纪科 " + paper.summary;
      entry.title = paper.title + " · " + entry.title.split(" · ").pop();
    }
    if (entry.id === "nav-about") entry.title = "关于我";
  }
}
if (ninja) ninja.data = searchEntries;
const finder = document.getElementById("site-search");
if(finder) finder.entries = searchEntries;
