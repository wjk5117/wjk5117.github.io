// Keep mailto available even if the Clipboard API is unavailable or blocked.
(() => {
  const zh = document.documentElement.lang === "zh-Hans";
  const email = document.querySelector(".home-email");
  const button = document.querySelector(".mail-copy");
  const status = document.querySelector(".mail-status");
  if (email && button && status && navigator.clipboard?.writeText) {
    button.hidden = false;
    let reset;
    button.addEventListener("click", async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(email.textContent.trim());
        status.textContent = zh ? "邮箱已复制" : "Email copied";
        button.querySelector("i").className = "ti ti-check";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(email);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = zh ? "地址已选中，请手动复制" : "Address selected. Copy to use it.";
      }
      reset = setTimeout(() => {
        status.textContent = "";
        button.querySelector("i").className = "ti ti-copy";
      }, 2400);
    });
  }

  const clock = document.querySelector(".home-office time");
  if (!clock || !window.Intl) return;
  const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Singapore" });
  let timer;
  function updateClock() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    const localTime = format.format(now);
    clock.dateTime = localTime;
    clock.textContent = (zh ? "新加坡 " : "Singapore ") + localTime;
    clock.hidden = false;
    timer = setTimeout(updateClock, 60000 - (now.getTime() % 60000));
  }
  document.addEventListener("visibilitychange", updateClock);
  updateClock();
})();
