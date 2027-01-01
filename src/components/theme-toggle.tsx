"use client";

export function ThemeToggle({ className = "" }: { className?: string }) {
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
    <button type="button" onClick={toggle} aria-label="Cambiar tema" className={`min-h-11 rounded-full border border-control px-5 ${className}`}>
      Tema
    </button>
  );
}
