/** Página de texto: título, aviso de demo y secciones legibles. */
export function Doc({ title, intro, legal, children }: { title: string; intro: string; legal?: boolean; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-prose">
      <h1 className="font-display text-4xl font-black leading-none text-balance md:text-5xl">{title}</h1>
      <p className="mt-3 text-muted">{intro}</p>
      {legal && <p className="mt-3 border border-l-4 border-line border-l-warn bg-surface p-3 text-sm">Texto de demo: Modernix no existe y no vende nada. No sirve como asesoramiento legal.</p>}
      <div className="mt-8 space-y-8 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-black [&_li]:mt-1 [&_p+p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}
