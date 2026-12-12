// create element for copy button in code blocks
const copyInChinese = document.documentElement.lang === "zh-Hans";
var codeBlocks = document.querySelectorAll("pre");
codeBlocks.forEach(function (codeBlock) {
  if (
    (codeBlock.querySelector("pre:not(.lineno)") || codeBlock.querySelector("code")) &&
    codeBlock.querySelector("code:not(.language-chartjs)") &&
    codeBlock.querySelector("code:not(.language-diff2html)") &&
    codeBlock.querySelector("code:not(.language-echarts)") &&
    codeBlock.querySelector("code:not(.language-geojson)") &&
    codeBlock.querySelector("code:not(.language-mermaid)") &&
    codeBlock.querySelector("code:not(.language-plotly)") &&
    codeBlock.querySelector("code:not(.language-vega_lite)")
  ) {
    // create copy button
    var copyButton = document.createElement("button");
    copyButton.className = "copy";
    copyButton.type = "button";
    const isCitation = codeBlock.closest(".bibtex") !== null;
    const label = copyInChinese ? (isCitation ? "复制 BibTeX" : "复制代码") : isCitation ? "Copy BibTeX" : "Copy code to clipboard";
    const source = codeBlock.querySelector("pre:not(.lineno)") || codeBlock.querySelector("code");
    let reset;
    function showStatus(message, icon) {
      copyButton.setAttribute("aria-label", message);
      copyButton.title = message;
      copyButton.innerHTML = '<i class="fa-solid fa-' + icon + '" aria-hidden="true"></i>';
      if (isCitation) copyButton.append(" " + message);
    }

    showStatus(label, "clipboard");
    copyButton.addEventListener("click", async function () {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        showStatus(copyInChinese ? "已复制" : "Copied", "clipboard-check");
      } catch {
        // Embedded previews and some browsers restrict clipboard access.
        window.getSelection().selectAllChildren(source);
        showStatus(copyInChinese ? "已选中文本" : "Text selected", "copy");
      }
      reset = setTimeout(() => showStatus(label, "clipboard"), 2500);
    });

    // create wrapper div
    var wrapper = document.createElement("div");
    wrapper.className = "code-display-wrapper";

    // add copy button and code block to wrapper div
    const parent = codeBlock.parentElement;
    parent.insertBefore(wrapper, codeBlock);
    wrapper.append(codeBlock);
    wrapper.append(copyButton);
  }
});

// Offer a direct action in each paper row as well as the expanded code block.
document.querySelectorAll(".copy-reference").forEach((button) => {
  const entry = button.closest(".links").parentElement;
  const code = entry.querySelector("div.bibtex code");
  const status = button.querySelector('[role="status"]');
  let timer;
  button.addEventListener("click", async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      status.textContent = copyInChinese ? "已复制" : "Copied";
    } catch {
      const toggle = entry.querySelector('[data-panel="bibtex"]');
      if (toggle.getAttribute("aria-expanded") !== "true") toggle.click();
      window.getSelection().selectAllChildren(code);
      status.textContent = copyInChinese ? "已选中" : "Selected";
    }
    timer = setTimeout(() => {
      status.textContent = copyInChinese ? "复制" : "Copy";
    }, 2500);
  });
});
