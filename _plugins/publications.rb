# frozen_string_literal: true

require "bibtex"

module Jekyll
  # Build the search index and both citation views from the same bibliography.
  class Publications < Generator
    def generate(site)
      config = site.config.fetch("scholar")
      source = site.in_source_dir(config.fetch("source"), config.fetch("bibliography"))
      private_fields = site.config.fetch("filtered_bibtex_keywords").map(&:to_sym) + [:month_numeric]
      base = site.config.fetch("url") + site.config["baseurl"].to_s
      papers = BibTeX.open(source).entries.transform_values do |entry|
        names = entry.author.map { |name| [name.first, name.last].join(" ") }
        paper = {
          "title" => entry.title.to_s,
          "preview" => entry[:preview].to_s,
          "venue" => entry[:abbr].to_s,
          "website" => entry[:website].to_s,
          "authors" => names.join(", "),
          "publication" => (entry[:journal] || entry[:booktitle]).to_s,
          "doi" => entry[:doi].to_s
        }
        article = {
          "@type" => "ScholarlyArticle",
          "name" => paper["title"],
          "author" => names.map { |name| { "@type" => "Person", "name" => name } },
          "datePublished" => entry[:year].to_s,
          "url" => "#{base}/publications/##{entry.key}",
          "isPartOf" => {
            "@type" => entry[:journal] ? "Periodical" : "CreativeWork",
            "name" => paper["publication"]
          }
        }
        article["@id"] = "https://doi.org/#{paper["doi"]}" unless paper["doi"].empty?
        if entry[:pdf]
          pdf = entry[:pdf].to_s
          pdf = "#{base}/assets/pdf/#{pdf}" unless pdf.start_with?("https://", "http://")
          article["encoding"] = { "@type" => "MediaObject", "contentUrl" => pdf, "encodingFormat" => "application/pdf" }
        end
        paper["article"] = article
        entry.fields.delete_if { |field, _| private_fields.include?(field) }
        paper["bibtex"] = entry.to_s.strip
        paper
      end
      site.collections.fetch("projects").docs.each do |project|
        key = project.data["paper_key"]
        next unless key

        paper = papers.fetch(key)
        paper["project"] = project.url
        paper["article"]["subjectOf"] = { "@type" => "WebPage", "url" => base + project.url }
      end
      site.data["papers"] = papers
      site.data["article_index"] = {
        "@context" => "https://schema.org", "@type" => "ItemList",
        "itemListElement" => papers.values.map { |paper| paper.fetch("article") }
      }
    end
  end
end
