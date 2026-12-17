export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${base}${clean}`;
}

export const pairsSampleUrl =
  import.meta.env.PUBLIC_PAIRS_SAMPLE_URL?.trim().match(/^https:\/\/[^\s]+$/)?.[0] ?? url("/pairs/");
