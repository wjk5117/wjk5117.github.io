# frozen_string_literal: true

# Run with bundle exec ruby bin/check_site.rb after a Jekyll build.
require "bibtex"
require "nokogiri"
require "uri"

Dir.chdir(File.expand_path("..", __dir__))
abort "AGENTS.md is present in the public output" if File.exist?("_site/AGENTS.md")

routes = %w[/ /news/ /publications/ /projects/ /cv/]
routes.concat(Dir.glob("_site/projects/*/index.html").map { |file| file.delete_prefix("_site").delete_suffix("index.html") })
pages = routes.to_h do |route|
  file = "_site#{route}index.html"
  abort "Missing #{file}. Run bundle exec jekyll build first." unless File.size?(file)
  [route, Nokogiri::HTML(File.read(file), nil, "UTF-8")]
end

errors = []
pages.each do |route, page|
  # Only check site-local references. No external requests are made.
  links = page.css("a[href], link[href], img[src], script[src]").map { |node| node["href"] || node["src"] }
  links.concat(page.css("video.scene-clip[data-src]").map { |video| video["data-src"] })
  page.css("source[srcset]").each do |source|
    links.concat(source["srcset"].split(",").filter_map { |item| item.split.first })
  end
  links.uniq.each do |link|
    next if link.empty? || link.start_with?("#", "//") || link.match?(/\A[a-z][a-z0-9+.-]*:/i)

    path = URI::DEFAULT_PARSER.unescape(link.split(/[?#]/, 2).first)
    file = "_site" + File.expand_path(path, route)
    file = File.join(file, "index.html") if File.directory?(file)
    errors << "#{route} links to missing file #{link}" unless File.size?(file)
  end
end

papers = BibTeX.open("_bibliography/papers.bib").entries
ids = ->(route) { pages.fetch(route).css(".publications .bibliography [id]").map { |node| node["id"] } }
featured = papers.values.select { |paper| paper[:selected_order] }.sort_by { |paper| paper[:selected_order].to_s.to_i }
order = featured.map { |paper| paper[:selected_order].to_s }
errors << "Duplicate selected_order in papers.bib" unless order == order.uniq
errors << "Check homepage selected_order and selected_papers.liquid" unless ids.call("/") == featured.map(&:key)
errors << "Publications page differs from papers.bib" unless ids.call("/publications/").sort == papers.keys.sort
errors << "Missing CV download link" unless pages["/cv/"].at_css('a[href*=".pdf"]')

# Every featured project must use the same video and still on both pages.
covers = lambda do |cards|
  cards.to_h do |card|
    video = card.at_css("video.scene-clip")&.[]("data-src")
    still = card.at_css("picture source")&.[]("srcset") || card.at_css("picture img")&.[]("src")
    [card["href"], [video, still]]
  end
end
catalogue = covers.call(pages["/projects/"].css("a.work-entry"))
featured_covers = covers.call(pages["/"].css("a.home-project"))
errors << "Missing featured project covers" if featured_covers.empty?
featured_covers.each do |href, media|
  errors << "Project cover differs from homepage for #{href}" unless catalogue[href] == media
end

news = pages["/news/"].css(".news tr").size
projects = pages["/projects/"].css(".projects .card").size
errors << "Empty news list" if news.zero?
errors << "Empty project list" if projects.zero?
abort errors.join("\n") unless errors.empty?
puts "Checked #{pages.size} pages, #{papers.size} papers (#{featured.size} featured), #{news} news items and #{projects} projects."
