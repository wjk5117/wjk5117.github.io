module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  // theme.js sets this attribute via dataset when visitors select a theme.
  dynamicAttributes: ["data-theme-setting"],
  // These classes are added at runtime by the external image viewer.
  safelist: [/^medium-zoom-/],
  skippedContentGlobs: ["_site/assets/**/*.html"],
};
