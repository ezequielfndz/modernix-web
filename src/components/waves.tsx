// Dos capas que se desplazan medio ancho: como la ola se repite, el ciclo no se nota.
const back = "M0 70Q180 20 360 70T720 70T1080 70T1440 70T1800 70T2160 70T2520 70T2880 70V160H0Z";
const front = "M0 100Q180 135 360 100T720 100T1080 100T1440 100T1800 100T2160 100T2520 100T2880 100V160H0Z";

export function Waves({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      {[back, front].map((d, i) => (
        <svg key={d} viewBox="0 0 2880 160" preserveAspectRatio="none" className={`ola ${i ? "ola-rapida" : ""}`}>
          <path d={d} fill="var(--accent)" />
        </svg>
      ))}
    </div>
  );
}
