# frozen_string_literal: true

require "bibtex"

module Jekyll
  # Build the search index and both citation views from the same bibliography.
  class Publications < Generator
    def generate(site)
      config = site.config.fetch("scholar")
      source = site.in_source_dir(config.fetch("source"), config.fetch("bibliography"))
      private_fields = site.config.fetch("filtered_bibtex_keywords").map(&:to_sym) + [:month_numeric]
      papers = BibTeX.open(source).entries.transform_values do |entry|
        names = entry.author.map { |name| [name.first, name.last].join(" ") }
        paper = {
          "title" => entry.title.to_s,
          "venue" => entry[:abbr].to_s,
          "authors" => names.join(", "),
          "publication" => (entry[:journal] || entry[:booktitle]).to_s,
          "doi" => entry[:doi].to_s
        }
        entry.fields.delete_if { |field, _| private_fields.include?(field) }
        paper["bibtex"] = entry.to_s.strip
        paper
      end
      site.collections.fetch("projects").docs.each do |project|
        key = project.data["paper_key"]
        next unless key

        paper = papers.fetch(key)
        paper["project"] = project.url
      end
      site.data["papers"] = papers
    end
  end
end
