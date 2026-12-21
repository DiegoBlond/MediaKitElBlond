(() => {
  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      // Ignora silenciosamente se o navegador bloquear armazenamento local
    }
  }

  const btn = document.getElementById("themeToggle");

  function applyTheme(theme) {
    const safeTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", safeTheme);
    if (btn) {
      btn.textContent = safeTheme === "dark" ? "Modo Claro" : "Modo Escuro";
    }
  }

  const saved = storageGet("elblond_theme");
  const prefersLight = Boolean(window.matchMedia?.("(prefers-color-scheme: light)").matches);
  applyTheme(saved || (prefersLight ? "light" : "dark"));

  btn?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    storageSet("elblond_theme", next);
    applyTheme(next);
  });
})();
