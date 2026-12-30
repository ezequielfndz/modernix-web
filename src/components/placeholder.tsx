import Link from "next/link";

export function Placeholder({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">{title}</h1>
      <p className="mt-4 max-w-prose text-muted">{children}</p>
      <Link href="/" className="mt-6 pill inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-on-accent">
        Ver componentes
      </Link>
    </>
  );
}
