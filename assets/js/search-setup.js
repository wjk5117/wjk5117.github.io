let searchTheme = determineComputedTheme();
const ninjaKeys = document.querySelector("ninja-keys");

if (searchTheme === "dark") {
  ninjaKeys.classList.add("dark");
} else {
  ninjaKeys.classList.remove("dark");
}

const openSearchModal = () => {
  // collapse navbarNav if expanded on mobile
  const toggle = document.querySelector('[aria-controls="navbarNav"]');
  if (toggle?.getAttribute("aria-expanded") === "true") toggle.click();
  ninjaKeys.open();
};

document.getElementById("search-toggle")?.addEventListener("click", openSearchModal);
