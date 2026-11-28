// Runs in <head> before the page paints, so a dark-mode user never sees a white flash.
// Your own choice (saved by the toggle) wins; otherwise the system setting decides.
export const THEME_STORAGE_KEY = "theme";

export const themeScript = `(() => {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const saved = localStorage.getItem("${THEME_STORAGE_KEY}");
    document.documentElement.classList.toggle("dark", saved ? saved === "dark" : media.matches);
  };
  apply();
  media.addEventListener("change", apply);
})();`;
