export function getTheme() {
  if (typeof window === "undefined") return "light";
  return localStorage.getItem("inkling-theme") || (document.documentElement.classList.contains("dark") ? "dark" : "light");
}

export function setTheme(theme) {
  if (typeof window === "undefined") return;
  localStorage.setItem("inkling-theme", theme);
  document.documentElement.classList.toggle("dark", theme === "dark");
}
