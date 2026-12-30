"use client";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Sin almacenamiento, el tema dura hasta recargar.
    }
  }

  return (
    <button type="button" onClick={toggle} aria-label="Cambiar tema" className="min-h-11 rounded-full border border-control px-3 sm:px-5">
      Tema
    </button>
  );
}
