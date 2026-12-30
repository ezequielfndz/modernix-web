export function Skeleton() {
  return (
    <div role="status">
      <span className="sr-only">Cargando</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="mt-8 divide-y divide-line border border-line">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-16 bg-surface" />
          ))}
        </div>
      </div>
    </div>
  );
}
