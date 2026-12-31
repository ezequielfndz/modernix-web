// El nombre se llena una vez, al cargar la página. La forma está en globals.css.
const text = { x: 0, y: 27, fontSize: 32, fontWeight: 900, textLength: 172, lengthAdjust: "spacingAndGlyphs" } as const;

export function Logo() {
  return (
    <svg viewBox="0 0 172 32" role="img" aria-label="Modernix" className="h-6 w-auto font-display md:h-8">
      <clipPath id="logo-letras">
        <text {...text}>MODERNIX</text>
      </clipPath>
      <text {...text} fill="var(--line)">MODERNIX</text>
      <g clipPath="url(#logo-letras)">
        <g className="logo-nivel">
          <path className="logo-ola" fill="var(--accent)" d="M-80 5q20-7 40 0t40 0t40 0t40 0t40 0t40 0t40 0V60H-80Z" />
        </g>
      </g>
    </svg>
  );
}
