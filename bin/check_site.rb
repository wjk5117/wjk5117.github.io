# frozen_string_literal: true

# Run with bundle exec ruby bin/check_site.rb after a Jekyll build.
require "bibtex"
require "json"
require "nokogiri"
require "uri"

Dir.chdir(File.expand_path("..", __dir__))
abort "AGENTS.md is present in the public output" if File.exist?("_site/AGENTS.md")

routes = %w[/ /news/ /publications/ /projects/ /cv/]
routes.concat(Dir.glob("_site/projects/*/index.html").map { |file| file.delete_prefix("_site").delete_suffix("index.html") })
localized = routes.map { |route| "/zh#{route}" }
pages = (routes + localized + %w[/404.html /zh/404.html]).to_h do |route|
  file = "_site#{route}" + (route.end_with?("/") ? "index.html" : "")
  abort "Missing #{file}. Run bundle exec jekyll build first." unless File.size?(file)
  [route, Nokogiri::HTML(File.read(file), nil, "UTF-8")]
end

errors = []
pages.each do |route, page|
  description = page.at_css('meta[name="description"]')&.[]("content")
  errors << "#{route} has no description" if description.to_s.strip.empty?
  canonical = page.at_css('link[rel="canonical"]')&.[]("href")
  errors << "#{route} has inconsistent sharing URL" unless canonical && canonical == page.at_css('meta[property="og:url"]')&.[]("content")
  english = route.delete_prefix("/zh")
  chinese = "/zh#{english}"
  lang, other = route == english ? ["en", chinese] : ["zh-Hans", english]
  errors << "Incorrect page language or canonical URL for #{route}" unless page.at_css("html")["lang"] == lang && URI(canonical.to_s).path == route
  errors << "Incorrect language switch for #{route}" unless page.at_css(".language-link")&.[]("href") == other
  { "en" => english, "zh-Hans" => chinese, "x-default" => english }.each do |language, path|
    alternate = page.at_css(%(link[rel="alternate"][hreflang="#{language}"]))&.[]("href")
    errors << "Missing or incorrect #{language} alternate on #{route}" unless alternate == pages[path].at_css('link[rel="canonical"]')&.[]("href")
  end
  if route == chinese
    page.css("a[href]:not(.language-link)").each do |link|
      path = link["href"].split(/[?#]/, 2).first
      errors << "#{route} switches language at #{link["href"]}" if routes.include?(path)
    end
    page.css(".news td, .home-intro p, .study-lead, .work-entry p, .home-project p").each do |node|
      errors << "Missing Chinese text on #{route}: #{node.text.strip[0, 55]}" unless node.text.match?(/\p{Han}/)
    end
    citations = ->(doc) { doc.css(".bibtex code, #cite pre").map { |node| node.text.strip } }
    errors << "Citations differ on #{route}" unless citations.call(page) == citations.call(pages[english])
  end
  image = page.at_css('meta[property="og:image"]')&.[]("content")
  errors << "#{route} lacks a sharing image" unless image&.start_with?("https://") && File.size?("_site#{URI(image).path}")

  # Only check site-local references. No external requests are made.
  links = page.css("a[href], link[href], img[src], script[src]").map { |node| node["href"] || node["src"] }
  links.concat(page.css("video.scene-clip[data-src]").map { |video| video["data-src"] })
  page.css("source[srcset]").each do |source|
    links.concat(source["srcset"].split(",").filter_map { |item| item.split.first })
  end
  links.uniq.each do |link|
    if link.strip.empty?
      errors << "#{route} contains an empty URL"
      next
    end
    next if link.start_with?("//") || link.match?(/\A[a-z][a-z0-9+.-]*:/i)

    path = URI::DEFAULT_PARSER.unescape(link.split(/[?#]/, 2).first)
    file = "_site" + File.expand_path(path, route)
    fragment = link.split("#", 2)[1]
    if fragment && !fragment.empty?
      target = pages[path.empty? ? route : path]
      if target && !target.at_xpath("//*[@id=$id]", nil, id: URI::DEFAULT_PARSER.unescape(fragment))
        errors << "#{route} links to missing anchor #{link}"
      end
    end
    file = File.join(file, "index.html") if File.directory?(file)
    errors << "#{route} links to missing file #{link}" unless File.size?(file)
  end
end

papers = BibTeX.open("_bibliography/papers.bib").entries
ids = ->(route) { pages.fetch(route).css(".publications .bibliography .row > [id]").map { |node| node["id"] } }
featured = papers.values.select { |paper| paper[:selected_order] }.sort_by { |paper| paper[:selected_order].to_s.to_i }
order = featured.map { |paper| paper[:selected_order].to_s }
errors << "Duplicate selected_order in papers.bib" unless order == order.uniq
errors << "Check homepage selected_order and selected_papers.liquid" unless ids.call("/") == featured.map(&:key)
errors << "Publications page differs from papers.bib" unless ids.call("/publications/").sort == papers.keys.sort
errors << "Missing CV download link" unless pages["/cv/"].at_css('a[href*=".pdf"]')

search = File.read("_site/assets/js/search-data.js")
publications = pages.fetch("/publications/")
errors << "Missing publication search input" unless publications.at_css("input#bibsearch")
errors << "Missing mobile publications shortcut" unless pages["/"].at_css('.home-papers-link[href="/publications/"]')
structured_data = ->(page) { JSON.parse(page.at_css('script[type="application/ld+json"]').content) }
articles = structured_data.call(publications).fetch("itemListElement")
index = articles.to_h { |article| [URI(article.fetch("url")).fragment, article] }
errors << "Publication metadata differs from papers.bib" unless articles.size == papers.size && index.keys.sort == papers.keys.sort
publications.css(".resource-filters button[data-filter]").each do |filter|
  key = filter["data-filter"]
  next if key.empty?

  errors << "No resources match filter #{key}" unless publications.at_css(%(.links [data-resource="#{key}"]))
end
papers.each do |key, paper|
  errors << "Missing search link for #{key}" unless search.include?("/publications/##{key}")
  article = index[key]
  authors = paper.author.map { |author| [author.first, author.last].join(" ") }
  unless article && article["@type"] == "ScholarlyArticle" && article["name"] == paper.title.to_s &&
         article["author"].map { |author| author["name"] } == authors && article["datePublished"] == paper[:year].to_s
    errors << "Incorrect structured publication data for #{key}"
  end
  errors << "Incorrect DOI metadata for #{key}" if paper[:doi] && article&.[]("@id") != "https://doi.org/#{paper[:doi]}"
  entry = publications.at_css("##{key}")
  next unless entry

  translated = pages["/zh/publications/"].at_css("##{key}")
  original = translated&.at_css(".paper-original")&.text&.strip
  errors << "Missing original title for #{key}" unless original == entry.at_css(".title").text.strip
  errors << "Missing Chinese title for #{key}" unless translated&.at_css(".title")&.text&.match?(/\p{Han}/)
  if entry.at_css("div.abstract") && !translated&.at_css("div.abstract p")&.text&.match?(/\p{Han}/)
    errors << "Missing Chinese summary for #{key}"
  end

  errors << "Author hidden for #{key}" unless entry.at_css(".author > em")&.text&.strip == "Jike Wang"
  errors << "Missing DOI link for #{key}" if paper[:doi] && !entry.at_css(%(a[href="https://doi.org/#{paper[:doi]}"]))
  errors << "Missing code link for #{key}" if paper[:code] && !entry.at_css(%(a[href="#{paper[:code]}"]))
  next unless paper[:bibtex_show]

  errors << "Missing BibTeX copy action for #{key}" unless entry.at_css("button.copy-reference")
  citation = entry.at_css(".bibtex code")&.text&.strip
  errors << "Wrong citation for #{key}" unless citation&.include?("{#{key},") && citation.include?("year = {#{paper[:year]}}")
end

pages.each do |route, page|
  next unless route.start_with?("/projects/") && route != "/projects/"

  project_citation = page.at_css("#cite pre")&.text&.strip
  entry = publications.at_css(%(.links a[href="#{route}"]))&.parent&.parent
  errors << "Missing project link or inconsistent citation for #{route}" unless project_citation && project_citation == entry&.at_css(".bibtex code")&.text&.strip
  article = structured_data.call(page).fetch("mainEntity")
  errors << "Different publication metadata for #{route}" unless entry && article == index[entry["id"]]
  errors << "Citation title differs for #{route}" unless page.at_css('meta[name="citation_title"]')&.[]("content") == article["name"]
end

sitemap = Nokogiri::XML(File.read("_site/sitemap.xml"), &:strict).remove_namespaces!
paths = sitemap.css("loc").map { |node| URI(node.text).path }
errors << "Missing pages in sitemap" unless ((routes + localized) - paths).empty?
errors << "Template pages in build" if paths.grep(%r{^/(blog|books)/}).any? || Dir.glob("_site/{blog,books}/**/*.html").any?
profile = structured_data.call(pages["/"])
errors << "Missing homepage profile" unless profile.dig("mainEntity", "@type") == "Person"
%w[/404.html /zh/404.html].each do |route|
  errors << "Check #{route} indexing" if paths.include?(route) || !pages[route].at_css('meta[name="robots"][content*="noindex"]')
  errors << "Unexpected redirect on #{route}" if pages[route].at_css('meta[http-equiv="refresh"]')
end

# Every featured project must use the same video and still on both pages.
covers = lambda do |cards|
  cards.to_h do |card|
    video = card.at_css("video.scene-clip")&.[]("data-src")
    still = card.at_css("picture source")&.[]("srcset") || card.at_css("picture img")&.[]("src")
    [card["href"], [video, still]]
  end
end
catalogue = covers.call(pages["/projects/"].css("a.work-entry"))
catalogue.keys.each_with_index do |route, i|
  next_route = pages.fetch(route).at_css(".study-next a:last-child")&.[]("href")
  errors << "Unexpected next project on #{route}" unless next_route == catalogue.keys[(i + 1) % catalogue.size]
  ["", "/zh"].each do |prefix|
    path = prefix + route
    page = pages.fetch(path)
    links = page.css(".study-switcher div a")
    errors << "Project order differs on #{path}" unless links.map { |link| link["href"] } == catalogue.keys.map { |key| prefix + key }
    errors << "Incorrect project selected on #{path}" unless page.at_css(".study-switcher [aria-current]")&.[]("href") == path
    errors << "Animation differs from catalogue on #{path}" unless page.at_css(".tour video")&.[]("data-src") == catalogue[route].first
    experiment = page.at_css("#ex-model")
    painter = "/assets/js/field-#{page.at_css(".research-study")["data-project"]}.js"
    errors << "Missing scene on #{path}" unless page.at_css(%(script[src^="#{painter}"])) && experiment&.at_css("canvas[aria-label]")
    errors << "Incomplete scene controls on #{path}" unless page.css(".ex-choices button").size == 3 && page.css(".ex-views button").size == 2
    if prefix == "/zh"
      errors << "Untranslated scene on #{path}" unless experiment&.at_css("canvas")&.[]("aria-label")&.match?(/\p{Han}/)
    end
    labels = page.css(".tour-parts button")
    pins = page.css(".tour-pins button")
    captions = page.css(".tour figcaption > span")
    errors << "Incomplete animation labels on #{path}" unless labels.size == 3 && pins.size == labels.size && captions.size == labels.size + 1
    errors << "Missing hands-on figure on #{path}" unless page.at_css("#interactive .study-compare") && page.at_css("#interactive .lab-readout")
    chapter_id = page.at_css(".study-body")&.[]("data-featured")
    chapters = page.css(".study-text > h2").map { |heading| "#" + heading["id"].to_s }
    errors << "Missing featured chapter on #{path}" unless chapters.include?("##{chapter_id}")
    errors << "Project navigation differs from article on #{path}" unless chapters == page.css(".study-body nav a").map { |link| link["href"] }
    if prefix == "/zh"
      (captions + labels + page.css(".lab-guide h2, .lab-guide p, .study-lead, .chapter-heading h2, .chapter-more, .chapter-mode")).each do |node|
        errors << "Untranslated tour text on #{path}: #{node.text}" unless node.text.match?(/\p{Han}/)
      end
    end
  end
end
sharing = ["/projects/", "/publications/", *catalogue.keys].map do |route|
  page = pages.fetch(route)
  image = page.at_css('meta[property="og:image"]')&.[]("content")
  errors << "Sharing cards differ for #{route}" unless image == page.at_css('meta[name="twitter:image"]')&.[]("content")
  errors << "Missing sharing image description for #{route}" if page.at_css('meta[property="og:image:alt"]')&.[]("content").to_s.strip.empty?
  image
end
errors << "Duplicate sharing image" unless sharing.uniq.size == sharing.size
featured_covers = covers.call(pages["/"].css("a.home-project"))
errors << "Missing featured project covers" if featured_covers.empty?
featured_covers.each do |href, media|
  errors << "Project cover differs from homepage for #{href}" unless catalogue[href] == media
end

news = pages["/news/"].css(".news tr").size
projects = pages["/projects/"].css(".projects .card").size
feed = Nokogiri::XML(File.read("_site/feed.xml"), &:strict).remove_namespaces!
feed_items = feed.css("entry link").map { |node| URI(node["href"]).fragment }
errors << "News feed differs from the news page" unless feed_items == pages["/news/"].css(".news tr").map { |row| row["id"] }
errors << "Placeholder news feed" if feed.at_css("title").text == "blank" || feed.css("summary").any? { |node| node.text.match?(/\A:\w+:/) }
errors << "Empty news list" if news.zero?
errors << "Empty project list" if projects.zero?
abort errors.join("\n") unless errors.empty?
puts "Checked #{routes.size} pages and 404 in English and Chinese, #{papers.size} papers (#{featured.size} featured), #{news} news items and #{projects} projects."
