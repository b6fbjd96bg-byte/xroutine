export type Theme = "dark" | "light";
// v2: the warm light theme is the default for everyone; only an explicit choice in Settings is saved.
const KEY = "superoutine_theme_v2";
const THEME_COLOR: Record<Theme, string> = { light: "#f7f5f0", dark: "#161513" };

export const getTheme = (): Theme => {
  try {
    return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

export const applyTheme = (t: Theme, persist = false) => {
  if (persist) {
    try { localStorage.setItem(KEY, t); } catch { /* private mode */ }
  }
  document.documentElement.classList.toggle("light", t === "light");
  document.documentElement.classList.toggle("dark", t === "dark");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[t]);
};
