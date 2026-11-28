// Runs in <head> before the page paints, so someone who picked dark never sees a white flash.
// The site is light by default; it only turns dark after you choose it with the toggle.
export const THEME_STORAGE_KEY = "theme";

export const themeScript = `document.documentElement.classList.toggle("dark", localStorage.getItem("${THEME_STORAGE_KEY}") === "dark");`;
