export const ALL_CHAPTER_ZH_BUNDLES = [
  "ch00-math-refresher",
  "ch01-knn-dt",
  "ch02-prob-inf",
  "ch03-linreg",
  "ch04-linclf",
  "ch05-opt",
  "ch06-dl",
  "ch07-svm",
  "ch08-dr",
  "ch09-cluster",
] as const;

export function normalizeZhSource(raw: string): string {
  return raw.replace(/\r\n/g, "\n").trim().replace(/\s+/g, " ");
}

/**
 * Dual-32-bit FNV-1a hash (64-bit effective key, 16 hex chars) for deterministic,
 * collision-free lookup between build-time HTML and lazy-loaded zh bundles.
 */
export function zhKey(raw: string): string {
  const s = normalizeZhSource(raw);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const p2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `z_${p1}${p2}`;
}

export function isTranslatableText(raw: string): boolean {
  const s = normalizeZhSource(raw);
  if (!s) return false;
  // Strip display/inline math and inline code to check if prose words remain
  const plain = s
    .replace(/\$\$[\s\S]+?\$\$/g, " ")
    .replace(/\$[^$\n]+?\$/g, " ")
    .replace(/`[^`]+`/g, " ");
  return /[A-Za-z]{2,}/.test(plain);
}

export function zhAttr(raw: string): string {
  return isTranslatableText(raw) ? ` data-zh="${zhKey(raw)}"` : "";
}
