export function LocalDataNotice({ source }: { source: "supabase" | "local" }) {
  if (source !== "local") return null;
  return <p className="mt-3 text-muted">Mostrando datos de ejemplo locales: falta conectar la base.</p>;
}
