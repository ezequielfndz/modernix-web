const hits = new Map<string, number[]>();

/** Límite simple en memoria, por instancia: frena repeticiones, no es protección anti-bots. */
export function allow(key: string, max = 5, windowMs = 10 * 60_000, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  hits.set(key, [...recent, now]);
  return true;
}
