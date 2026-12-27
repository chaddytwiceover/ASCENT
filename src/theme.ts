const key = "ascent.night";
export function isNight() {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
export function applyTheme(night = isNight()) {
  document.documentElement.dataset.theme = night ? "dark" : "light";
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute("content", night ? "#0c1518" : "#e3ece8");
}
export function setNight(night: boolean) {
  applyTheme(night);
  try {
    localStorage.setItem(key, night ? "1" : "0");
  } catch {
    // The choice still applies until the page closes.
  }
}
