# frozen_string_literal: true

require "bibtex"

module Jekyll
  # Build the search index and both citation views from the same bibliography.
  class Publications < Generator
    def generate(site)
      config = site.config.fetch("scholar")
      source = site.in_source_dir(config.fetch("source"), config.fetch("bibliography"))
      private_fields = site.config.fetch("filtered_bibtex_keywords").map(&:to_sym) + [:month_numeric]
      baseurl = site.config["baseurl"].to_s
      base = site.config.fetch("url") + baseurl
      papers = BibTeX.open(source).entries.transform_values do |entry|
        names = entry.author.map { |name| [name.first, name.last].join(" ") }
        paper = {
          "title" => entry.title.to_s,
          "preview" => entry[:preview].to_s,
          "venue" => entry[:abbr].to_s,
          "website" => entry[:website].to_s,
          "resources" => {},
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
        resources = paper["resources"]
        resources["code"] = entry[:code].to_s if entry[:code]
        resources["video"] = entry[:video].to_s if entry[:video]
        if entry[:pdf]
          pdf = entry[:pdf].to_s
          local = !pdf.start_with?("https://", "http://")
          resources["pdf"] = local ? "#{baseurl}/assets/pdf/#{pdf}" : pdf
          resources["preprint"] = true if entry[:pdf_version].to_s == "preprint"
          pdf = "#{base}/assets/pdf/#{pdf}" if local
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
        # A paper and the lab can have different videos. Keep each source
        # identifiable and make the project's repository discoverable on both pages.
        resources = paper["resources"]
        resources["code"] ||= project.data["code"] if project.data["code"]
        demo = project.data["demo"]
        resources["demo"] = demo if demo && demo != resources["video"]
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
