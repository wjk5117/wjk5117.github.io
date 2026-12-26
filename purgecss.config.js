module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  // Visitors select theme settings and flip the METRO magnets via dataset.
  dynamicAttributes: ["data-theme-setting", "data-pole"],
  // These classes are added at runtime by the external image viewer.
  safelist: [/^medium-zoom-/],
  skippedContentGlobs: ["_site/assets/**/*.html"],
};
