"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert">
      <h1 className="font-display text-4xl font-black">No pudimos cargar esta página</h1>
      <p className="mt-3 text-muted">Puede ser un problema de conexión con la base de datos.</p>
      <button type="button" onClick={reset} className="mt-6 min-h-11 rounded-full bg-accent px-6 font-semibold text-on-accent">
        Reintentar
      </button>
    </div>
  );
}
