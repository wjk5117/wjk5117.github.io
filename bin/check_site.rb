# frozen_string_literal: true

# Run with bundle exec ruby bin/check_site.rb after a Jekyll build.
require "bibtex"
require "csv"
require "json"
require "nokogiri"
require "uri"
require "yaml"
require "zlib"

Dir.chdir(File.expand_path("..", __dir__))
abort "AGENTS.md is present in the public output" if File.exist?("_site/AGENTS.md")

routes = %w[/ /news/ /publications/ /projects/ /cv/]
routes.concat(Dir.glob("_site/projects/*/index.html").map { |file| file.delete_prefix("_site").delete_suffix("index.html") })
localized = routes.map { |route| "/zh#{route}" }
pages = (routes + localized + %w[/404.html /zh/404.html]).to_h do |route|
  file = "_site#{route}" + (route.end_with?("/") ? "index.html" : "")
  abort "Missing #{file}. Run bundle exec jekyll build first." unless File.size?(file)
  [route, Nokogiri::HTML5(File.read(file), nil, "UTF-8")]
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
    page.css(".news .news-text, .home-intro p, .study-lead, .work-entry p, .work-demo, .home-project p, .plate-lead, .plate-figure, .plate-scene, .plate-reference, .plate-notes [data-piece] span").each do |node|
      errors << "Missing Chinese text on #{route}: #{node.text.strip[0, 55]}" unless node.text.match?(/\p{Han}/)
    end
    citations = ->(doc) { doc.css(".bibtex code, #cite pre").map { |node| node.text.strip } }
    errors << "Citations differ on #{route}" unless citations.call(page) == citations.call(pages[english])
  end
  image = page.at_css('meta[property="og:image"]')&.[]("content")
  errors << "#{route} lacks a sharing image" unless image&.start_with?("https://") && File.size?("_site#{URI(image).path}")

  ids = page.css("[id]").map { |node| node["id"] }
  ids.tally.each { |id, count| errors << "Duplicate id #{id} on #{route}" if count > 1 }
  %w[aria-controls aria-labelledby aria-describedby].each do |attribute|
    referenced = page.css("[#{attribute}]").flat_map { |node| node[attribute].split }
    (referenced - ids).each { |id| errors << "#{route} references missing #{attribute} target #{id}" }
  end
  errors << "Missing skip destination for #{route}" unless page.css("main#main-content").size == 1 && page.at_css('a.skip-content[href="#main-content"]')
  errors << "Missing search dialog on #{route}" unless page.at_css("dialog#site-search input#find-query")
  errors << "Image without alt on #{route}" if page.at_css("img:not([alt])")
  page.css(".plate-entry").each do |card|
    model = card.at_css(".plate-launch")
    name = model["data-plate"]
    parts = card.css("[data-piece]")
    errors << "Check selectable parts of #{name} on #{route}" unless parts.map { |piece| piece["data-piece"] }.sort == %w[1 2 3]
    parts.each do |piece|
      view = piece["data-view"].to_s.split(",")
      errors << "Invalid camera preset on #{route} for #{name}" unless view.size == 6 && view.all? { |s| Float(s, exception: false)&.finite? }
    end
    guides = JSON.parse(model["data-guides"] || "[]")
    targets_ok = guides.all? do |id, *coords|
      (1..3).cover?(id) && [4, 6].include?(coords.size) && coords.all? { |v| v.is_a?(Numeric) && v.between?(0, 100) }
    end
    errors << "Invalid overview labels for #{name}" unless targets_ok && !guides.empty? && guides.map(&:first).uniq.size == guides.size
    reference = card.at_css(".plate-reference")
    unless reference && !reference.text.strip.empty? && reference["href"].to_s.match?(%r{\A(?:https://|/assets/pdf/[^#]+\.pdf#page=[1-9]\d*\z)})
      errors << "Missing model reference for #{name} on #{route}"
    end
    offsets = JSON.parse(model["data-unpack"])
    errors << "Invalid layer offsets for #{name}" unless offsets.size == 3 && offsets.all? { |v| v.size == 3 && v.all?(Numeric) }
    errors << "Missing 3D viewer on #{route}" unless page.at_css("dialog.plate-viewer[data-engine]")
    errors << "Missing fixed-angle views for #{name} on #{route}" unless model["data-views"] == "/assets/research/views/#{name}"
    %w[thumb still geometry].each do |key|
      errors << "Missing #{name} #{key} on #{route}" if model["data-#{key}"].to_s.empty?
    end
  end

  # Only check site-local references. No external requests are made.
  links = page.css("a[href], link[href], img[src], image[href], script[src]").map { |node| node["href"] || node["src"] }
  links.concat(page.css(".plate-launch[data-still]").map { |node| node["data-still"] })
  %w[data-src data-engine data-photo data-scan data-thumb data-geometry data-atlas data-recording data-frames].each do |key|
    links.concat(page.css("[#{key}]").map { |node| node[key] })
  end
  page.css("source[srcset], img[srcset], img[data-srcset]").each do |source|
    links.concat((source["srcset"] || source["data-srcset"]).split(",").filter_map { |item| item.split.first })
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

# Models are gzip-compressed regardless of the HTTP transfer encoding. Check
# the actual section IDs, camera and buffer lengths against model-renderer.js.
def valid_mesh?(file)
  bytes = Zlib.gunzip(File.binread(file))
  return false unless bytes.start_with?("JW02") && bytes.bytesize >= 32

  count, *camera = bytes.unpack("@4Ve6")
  return false unless count.positive? && camera.all?(&:finite?) && camera.last.positive?

  pos = 32
  vertices = 4
  indices = 6
  layers = []
  count.times do
    return false if pos + 12 > bytes.bytesize

    copies, points, faces = bytes.unpack("V3", offset: pos)
    return false if copies.zero? || points.zero? || faces.zero? || !(faces % 3).zero?

    pos += 12 + points * 10 + faces * 2
    return false if pos + copies * 56 > bytes.bytesize

    copies.times { |i| layers << bytes.getbyte(pos + i * 56 + 54) }
    pos += copies * 56
    vertices += copies * points
    indices += copies * faces
  end
  # The wearable illustrations have a stationary display head (group 4).
  expected = %w[oralsense mutouch].include?(File.basename(file, ".bin")) ? [1, 2, 3, 4] : [1, 2, 3]
  pos == bytes.bytesize && layers.uniq.sort == expected && vertices <= 600_000 && indices <= 2_000_000
rescue Zlib::Error, SystemCallError
  false
end

models = YAML.safe_load_file("_data/plates.yml").values.map { |plate| plate.fetch("id") }.sort
["/publications/", "/zh/publications/"].each do |route|
  gallery = pages.fetch(route).css(".plate-launch").map { |link| link["data-plate"] }.sort
  errors << "3D gallery differs from plates.yml on #{route}" unless gallery == models
end
# Every preset and exploded view must also work without GPU acceleration.
view_ids = %w[1 2 3 0-split 1-split 2-split 3-split]
models.each do |name|
  errors << "Invalid model for #{name}" unless valid_mesh?("_site/assets/research/plates/#{name}.bin")
  views = view_ids.filter_map do |suffix|
    file = "_site/assets/research/views/#{name}-#{suffix}.webp"
    headers = File.binread(file, 12) if File.size?(file)
    if headers&.start_with?("RIFF") && headers.end_with?("WEBP") && headers[4, 4].unpack1("V") + 8 == File.size(file)
      File.binread(file)
    else
      errors << "Missing or invalid camera view #{file}"
      nil
    end
  end
  errors << "Camera presets repeat for #{name}" unless views.uniq.size == views.size
end
# Some CSS minifiers mangle a custom property inside calc() into var( -  - name).
Dir.glob("_site/assets/css/*.css").each do |file|
  errors << "Broken CSS variable in #{file}" if File.read(file).match?(/var\(\s*-\s+-/)
end

# Compare the embedded three-line fallback with the same real recording used
# by the nine-sensor viewer. A new CSV must not silently change these units.
csv_path = pages.fetch("/projects/polaris_project/").at_css("[data-recording]")["data-recording"]
recording = CSV.read("_site#{URI(csv_path).path}", headers: true)
fallback = YAML.safe_load_file("_data/polaris_trace.yml").fetch("traces")
samples = recording.map do |row|
  (1..9).map { |s| row["Sensor #{s}"].delete("()").split(",").map { |v| Float(v) } }
end
valid_samples = recording.size == 310 && recording.each_with_index.all? do |row, i|
  (row["Time Stamp"].to_f - i / 100.0).abs < 1e-6 &&
    samples[i].all? { |axes| axes.size == 3 && axes.all? { |v| (-40..100).cover?(v) } }
end
errors << "Invalid Polaris recording or change of plotting range" unless valid_samples
fallback.each do |trace|
  points = trace.fetch("points").split
  matches = points.size == samples.size && points.each_with_index.all? do |point, i|
    x, y = point.split(",").map(&:to_f)
    x == i && (100 - y - samples[i][trace.fetch("sensor") - 1][2]).abs <= 0.0051
  end
  errors << "Polaris fallback differs from CSV, sensor #{trace["sensor"]}" unless matches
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
  if paper[:pdf]
    [entry, translated].compact.each do |row|
      pdf = row.at_css('a[data-resource="pdf"]')
      unless pdf && pdf["target"] == "_blank" && pdf.text.include?("PDF") && URI.join(article.fetch("url"), pdf["href"]).to_s == article.dig("encoding", "contentUrl")
        errors << "Mismatched PDF for #{key}"
      end
      if paper[:pdf_version].to_s == "preprint" && !pdf&.text&.match?(/preprint|预印本/i)
        errors << "Unlabeled preprint for #{key}"
      end
    end
  end
  next unless paper[:bibtex_show]

  errors << "Missing BibTeX copy action for #{key}" unless entry.at_css("button.copy-reference")
  citation = entry.at_css(".bibtex code")&.text&.strip
  errors << "Non-bibliographic field in citation for #{key}" if citation&.include?("pdf_version")
  errors << "Wrong citation for #{key}" unless citation&.include?("{#{key},") && citation.include?("year = {#{paper[:year]}}")
end

pages.each do |route, page|
  next unless route.start_with?("/projects/") && page.at_css(".research-study")

  project_citation = page.at_css("#cite pre")&.text&.strip
  entry = publications.at_css(%(.links a[href="#{route}"]))&.parent&.parent
  errors << "Missing project link or inconsistent citation for #{route}" unless project_citation && project_citation == entry&.at_css(".bibtex code")&.text&.strip
  article = structured_data.call(page).fetch("mainEntity")
  repository = page.at_css('.study-tools a[href^="https://github.com/"]')
  if repository && !entry&.at_css(%(.links a[data-resource="code"][href="#{repository["href"]}"]))
    errors << "Project repository missing from publication filters for #{route}"
  end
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
    errors << "Incomplete scene controls on #{path}" unless page.css(".ex-choices button").size == 3 && page.css(".ex-views button").size == 3
    if prefix == "/zh"
      errors << "Untranslated scene on #{path}" unless experiment&.at_css("canvas")&.[]("aria-label")&.match?(/\p{Han}/)
    end
    labels = page.css(".tour-parts button")
    pins = page.css(".tour-pins button")
    captions = page.css(".tour figcaption > span")
    errors << "Incomplete animation labels on #{path}" unless labels.size == 3 && pins.size == labels.size && captions.size == labels.size + 1
    errors << "Missing hands-on figure on #{path}" unless page.at_css("#interactive .study-compare") && page.at_css("#interactive .lab-readout")
    unless page.at_css("button.lab-share") && page.at_css("button.chapter-share") && page.at_css('script[src^="/assets/js/study-links.js"]')
      errors << "Missing share controls for the interactive figures on #{path}"
    end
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
# An experiment should open in the current language from the catalogue and
# remain discoverable through search even if it is inside a folded chapter.
examples = YAML.safe_load_file("_data/quick_demos.yml")
examples.each do |scene, items|
  route = catalogue.keys.find { |key| pages[key].at_css(".research-study")["data-project"] == scene }
  unless route && items.any?
    errors << "Missing project or demos for #{scene}"
    next
  end
  ["", "/zh"].each do |prefix|
    gallery = pages.fetch("#{prefix}/projects/experiments/")
    return_url = "#{prefix}/projects/experiments/#demo-#{scene}"
    unless gallery.at_css("#demo-#{scene}") && pages[prefix + route].at_css(%(.study-next a[href="#{return_url}"]))
      errors << "Missing return link for #{scene} demos on #{prefix}#{route}"
    end
    tour_url = "#{prefix}/projects/observatory/##{scene}"
    card = pages.fetch("#{prefix}/projects/").at_css("#project-#{scene}")
    errors << "Missing tour shortcut to #{tour_url}" unless card&.at_css(%(.work-demo[href="#{tour_url}"]))
    items.each do |anchor, title, chinese|
      tile = gallery.at_css(%(a.demo-tile[href="#{prefix}#{route}##{anchor}"]))
      media = "/assets/research/previews/#{scene}-#{anchor}"
      expected = prefix.empty? ? title : chinese
      unless tile && tile.text.include?(expected) && tile["data-frames"].to_s.start_with?(media + "-steps.webp") && tile.at_css("img")&.[]("src")&.start_with?(media + ".webp")
        errors << "Missing or inconsistent preview for #{scene} #{anchor} in #{prefix}/projects/experiments/"
      end
      errors << "Incomplete search entry for #{scene} #{anchor}" unless search.include?(route + "#" + anchor) && search.include?(title) && search.include?(chinese)
      errors << "Missing #{anchor} on #{prefix}#{route}" unless pages[prefix + route].at_css("##{anchor}")
    end
  end
end

["", "/zh"].each do |prefix|
  tour_path = "#{prefix}/projects/observatory/"
  tour = pages.fetch(tour_path)
  list = pages.fetch("#{prefix}/projects/")
  order = list.css(".work-story").map { |node| node["id"].delete_prefix("project-") }
  errors << "Tour scenes differ from Projects on #{tour_path}" unless order == tour.css(".observatory-scene").map { |node| node["id"] }
  errors << "Tour navigation differs on #{tour_path}" unless order.map { |id| "##{id}" } == tour.css(".observatory-track a").map { |link| link["href"] }
  errors << "Tour starts at the wrong scene on #{tour_path}" unless tour.at_css(".field-start")&.[]("href") == "##{order.first}"
  order.each_with_index do |id, index|
    scene = tour.at_css("##{id}")
    target = "##{order[index + 1] || 'field'}"
    errors << "Broken tour sequence at #{tour_path}##{id}" unless scene&.at_css(".stage-next")&.[]("href") == target
    route = list.at_css("#project-#{id} .work-entry")["href"]
    destination = pages.fetch(route)
    reference = destination.at_css(".study-result")&.[]("id")
    href = "#{route}##{reference}"
    unless reference && scene&.at_css(%(.stage-venue[href="#{href}"])) && scene.at_css(%(.stage-source[href="#{href}"])) &&
           scene.at_css('.stage-resources a[href$=".pdf"]') && destination.at_css(%(.result-back[href="#{tour_path}##{id}"])) &&
           destination.at_css(%(.ex-views button[aria-pressed="true"][aria-controls="#{reference}"])) &&
           destination.at_css('.study-result .result-citation[href*=".pdf#page="]')
      errors << "Missing measured result, return link or paper for #{id} on #{tour_path}"
    end
    prompts = destination.css('.study-questions a[href^="#"]').map { |a| a["href"] }
    unless prompts.uniq.length == 4 && prompts.all? { |link| destination.at_css(link) } &&
           destination.at_css(%(.study-try[href="#{tour_path}##{id}"])) && destination.at_css(%(.result-route a[href="#{tour_path}#{target}"]))
      errors << "Missing experiment links on #{route}"
    end
  end
  ["#{prefix}/", "#{prefix}/projects/"].each do |page|
    errors << "Missing tour link on #{page}" unless pages.fetch(page).at_css(%(a[href="#{tour_path}"]))
  end
  ["#{prefix}/projects/", tour_path].each do |page|
    errors << "Missing figure index on #{page}" unless pages.fetch(page).at_css(%(a[href="#{prefix}/projects/experiments/"]))
  end
end

sharing = (routes + localized).map do |route|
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

news = pages["/news/"].css(".news .news-item").size
projects = pages["/projects/"].css(".projects .card").size
feed = Nokogiri::XML(File.read("_site/feed.xml"), &:strict).remove_namespaces!
feed_items = feed.css("entry link").map { |node| URI(node["href"]).fragment }
errors << "News feed differs from the news page" unless feed_items == pages["/news/"].css(".news .news-item").map { |row| row["id"] }
errors << "Placeholder news feed" if feed.at_css("title").text == "blank" || feed.css("summary").any? { |node| node.text.match?(/\A:\w+:/) }
feed_items.each { |id| errors << "Missing news search link for #{id}" unless search.include?("/news/##{id}") }
errors << "Empty news list" if news.zero?
errors << "Empty project list" if projects.zero?
abort errors.join("\n") unless errors.empty?
puts "Checked #{routes.size} pages and 404 in English and Chinese, #{papers.size} papers (#{featured.size} featured), #{news} news items and #{projects} projects."
puts "Checked #{models.size} models, #{models.size * view_ids.size} fixed views, #{examples.values.sum(&:size)} interactive exhibits and #{sharing.size} sharing images."
