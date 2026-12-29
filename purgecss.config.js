module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  // The observatory adds its return navigation only on a visit from a scene.
  dynamicAttributes: ["data-theme-setting", "data-pole", "data-tour"],
  // These classes are added at runtime by the external image viewer.
  safelist: [/^medium-zoom-/],
  skippedContentGlobs: ["_site/assets/**/*.html"],
};
