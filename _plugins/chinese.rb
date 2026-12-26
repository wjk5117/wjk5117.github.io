# frozen_string_literal: true

require "nokogiri"
require "cgi"
require "json"
require "date"

module Jekyll
  # Reserve localized URLs before the sitemap is rendered. The final HTML reuses
  # the English layout, links, figures and citations populated by Jekyll Scholar.
  class ChinesePages < Generator
    priority :low

    def generate(site)
      routes = site.data.fetch("zh").fetch("pages")
      originals = site.pages + site.collections.fetch("projects").docs
      routes.each_key do |url|
        source = originals.find { |page| page.url == url }
        raise "No English source for #{url}" unless source

        page = PageWithoutAFile.new(site, site.source, "zh", "index.html")
        page.content = ""
        page.data["permalink"] = "/zh#{url}"
        page.data["layout"] = nil
        page.data["sitemap"] = !source.data["noindex"]
        page.data["original_url"] = url
        site.pages << page
      end
    end
  end

  class ChineseEdition
    def initialize(site)
      data = site.data.fetch("zh")
      @pages = data.fetch("pages")
      @papers = data.fetch("papers")
      @catalog = data.reject { |key, _| %w[pages papers].include?(key) }.values.reduce({}, :merge)
      site.data.fetch("quick_demos").each_value do |examples|
        examples.each { |_, english, chinese| @catalog[english] = chinese }
      end
      @origin = site.config.fetch("url") + site.config["baseurl"].to_s
      @footer = site.time.strftime("© %Y 王纪科 · 更新于 %Y 年 %-m 月 %-d 日")
    end

    def render(source)
      @url = source.url
      @doc = Nokogiri::HTML5.parse(source.output, nil, "UTF-8")
      @doc.at_css("html")["lang"] = "zh-Hans"
      localize_head
      localize_text
      localize_cv if @url == "/cv/"
      localize_papers
      keep_measurements_together
      localize_links
      @doc.at_css("footer .footer-date").content = @footer
      @doc.to_html
    end

    private

    def localize_head
      meta = @pages.fetch(@url)
      title = "#{meta.fetch("title")} | 王纪科（Jike Wang）"
      @doc.at_css("title").content = title
      @doc.at_css('link[rel="canonical"]')["href"] = @origin + "/zh" + @url
      # Each social card has its own short copy. Keep Person.image as the portrait.
      card = @doc.at_css('meta[property="og:image"]')&.[]("content")
      chinese_card = card&.sub(%r{/assets/social/([^/]+)\z}, '/assets/social/zh-\1')
      @doc.css("meta").each do |tag|
        case tag["property"] || tag["name"]
        when "og:url" then tag["content"] = @origin + "/zh" + @url
        when "og:title", "twitter:title" then tag["content"] = title
        when "description", "og:description", "twitter:description" then tag["content"] = meta.fetch("description")
        when "og:image", "twitter:image" then tag["content"] = chinese_card
        when "og:image:alt", "twitter:image:alt" then tag["content"] = title
        when "og:locale" then tag["content"] = "zh_CN"
        when "og:locale:alternate" then tag["content"] = "en_US"
        end
      end
      @doc.css('script[type="application/ld+json"]').each do |script|
        data = JSON.parse(script.content)
        next unless %w[WebPage ProfilePage].include?(data["@type"])

        data["url"] = @origin + "/zh" + @url
        data["inLanguage"] = "zh-Hans"
        data["name"] = title
        data["image"] = chinese_card if data["image"] && chinese_card
        script.content = JSON.generate(data).gsub("<", '\u003c')
      end
    end

    # Translated prose can reorder existing links using [1|label], [2|label] etc.
    # URLs are always taken from the corresponding English paragraph.
    def paragraph(node, chinese)
      links = node.css("a")
      html = CGI.escapeHTML(chinese).gsub(/\*\*(.+?)\*\*/, '<strong>\1</strong>').gsub(/`([^`]+)`/, '<code>\1</code>')
      html = html.gsub(/\[(\d+)\|([^\]]+)\]/) do
        link = links[Regexp.last_match(1).to_i - 1].dup
        link.inner_html = Regexp.last_match(2)
        link.to_html
      end
      emoji = node.at_css("img.emoji")
      node.inner_html = (emoji ? emoji.to_html + " " : "") + html
    end

    def translate(text)
      return @catalog[text] if @catalog.key?(text)

      case text
      when /\AEnlarge figure\. (.+)/ then "放大图片。#{@catalog.fetch($1, $1)}"
      when /\ANext project, (.+)/ then "下一个项目，#{$1}"
      when /\ACopy BibTeX for (.+)/ then "复制《#{$1}》的 BibTeX 引用"
      when /\A\+ (\d+) more authors?/ then "另有 #{$1} 位作者"
      when /\A[A-Z][a-z]{2} \d{2}, \d{4}\z/ then Date.strptime(text, "%b %d, %Y").strftime("%Y 年 %-m 月 %-d 日")
      when /\A[A-Z][a-z]{2} \d{4}\z/ then Date.strptime(text, "%b %Y").strftime("%Y 年 %-m 月")
      when /\A(\d+) h\z/ then "#{$1} 小时"
      when /\AUpdated (\w+ \d{4})\z/ then Date.strptime($1, "%B %Y").strftime("更新于 %Y 年 %-m 月")
      when /\A(\d{4}\.\d{2}) – Present\z/ then "#{$1} 至今"
      end
    end

    def localize_text
      @doc.css(".home-intro p, .home-bio > p, .home-updates li p, .news .news-text, .study-text > p, .study-text > ol > li, .study-text > ul > li").each do |node|
        next unless node.at_css("strong, em, a, code")

        chinese = @catalog[node.text.split.join(" ")]
        paragraph(node, chinese) if chinese
      end
      @doc.css("body [aria-label], body [alt], body [placeholder], body [title]").each do |node|
        %w[aria-label title placeholder alt].each do |key|
          next unless node[key]

          translation = translate(node[key])
          node[key] = translation if translation
        end
      end
      @doc.xpath("//body//text()[normalize-space()]").each do |node|
        next if node.ancestors.any? { |ancestor| %w[script style pre code].include?(ancestor.name) }

        translation = translate(node.text.split.join(" "))
        next unless translation

        text = node.text.sub(/\S.*\S|\S/m) { translation }
        node.content = text.sub(/\A\s+(?=[，、（])/, "").sub(/、\s+\z/, "、")
      end
      @doc.css(".news-item time").each do |day|
        day.content = Date.iso8601(day["datetime"]).strftime("%-m 月 %-d 日")
      end
      @doc.css(".home-name h1, .cv-profile h2").each do |heading|
        heading.inner_html = '王纪科 <span lang="en">Jike Wang</span>'
      end
      brand = @doc.at_css(".navbar-brand")
      brand.at_css(".font-weight-bold").content = "王纪科"
      alternate = brand.at_css(".brand-alternate")
      alternate["lang"] = "en"
      alternate.content = "(Jike Wang)"
    end

    def localize_cv
      @doc.css(".cv-pdf").each { |link| link.children.last.content = " 英文 PDF" }
      # Keep formal paper and talk titles. Use the shorter project names in the project list.
      @doc.css("#projects + div h3 a").each do |link|
        title = @pages.dig(link["href"], "title")
        link.content = title if title
      end
      # Some service summaries repeat the role, venue and year already on the same row.
      @doc.css("#volunteer + div .cv-note").each { |note| note.remove if note.text.strip.empty? }
    end

    def localize_papers
      @doc.css(".publications .bibliography .row > [id]").each do |entry|
        article = @papers[entry["id"]]
        next unless article

        title = entry.at_css(".title")
        english = title.dup
        english["class"] = "paper-original"
        english["lang"] = "en"
        title.content = article.fetch("title")
        title.add_next_sibling(english)
        abstract = entry.at_css("div.abstract")
        next unless abstract

        abstract.at_css("p")["lang"] = "en"
        abstract.children.first.add_previous_sibling("<p><strong>中文导读</strong>　#{CGI.escapeHTML(article.fetch("summary"))}</p><strong>英文摘要</strong>")
      end
    end

    # A Chinese unit can otherwise split between its two characters on narrow screens.
    def keep_measurements_together
      measure = /\d+(?:\.\d+)?(?: × \d+(?:\.\d+)?)* (?:厘米|毫米|毫秒|毫瓦|英里\/小时|公里\/小时|小时|分钟|比特|克|秒|瓦)/
      @doc.css(".study-text p, .study-intro figcaption, .cv-note, .cv-row .item, .abstract p:first-child").xpath(".//text()").each do |node|
        next unless node.text.match?(measure)

        node.replace(CGI.escapeHTML(node.text).gsub(measure, '<span class="zh-measure">\0</span>'))
      end
    end

    def localize_links
      @doc.css("a[href]").each do |link|
        next if link["class"].to_s.split.include?("language-link")

        # Schools may publish separate homepages for international and Chinese readers.
        link["href"] = @catalog.fetch(link["href"], link["href"]) if link["href"].start_with?("https://")
        path = link["href"].delete_prefix(@origin).split(/[?#]/, 2).first
        link["href"] = "/zh" + link["href"].delete_prefix(@origin) if @pages.key?(path)
      end
      picker = @doc.at_css(".language-picker")
      picker.inner_html = %(<a class="language-link" href="#{@url}" hreflang="en" lang="en" aria-label="Switch to English" title="Switch to English">EN</a><span aria-hidden="true">/</span><span aria-current="true">中</span>)
    end
  end

  Hooks.register :site, :post_render do |site|
    edition = ChineseEdition.new(site)
    originals = (site.pages + site.collections.fetch("projects").docs).to_h { |page| [page.url, page] }
    site.pages.each do |page|
      source_url = page.data["original_url"]
      page.output = edition.render(originals.fetch(source_url)) if source_url
    end
  end
end
