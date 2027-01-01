"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="min-h-11 rounded-full border border-control px-5">
      Descargar resumen (PDF)
    </button>
  );
}
