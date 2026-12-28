import { APP_CONFIG } from "../config";

const PREVIEW_KEY = "parabol_ai_preview_v1";
const PREVIEW_SECRET = "parabol";

function isLocalHost(): boolean {
  if (typeof window === "undefined") return false;
  const h = window.location.hostname;
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]";
}

function stripPreviewParam(params: URLSearchParams): void {
  params.delete("ai_preview");
  const next = params.toString();
  const cleanUrl = `${window.location.pathname}${next ? `?${next}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", cleanUrl);
}

/**
 * Keeps AI Tutor private until `APP_CONFIG.aiTutorEnabled` is flipped to `true`.
 * - Automatically active on localhost / 127.0.0.1 (dev & local preview harness).
 * - Privately unlockable in your own browser on production via `?ai_preview=parabol`
 *   (and hidden again via `?ai_preview=off`).
 * - Completely hidden for all public visitors.
 */
export function isAiTutorVisible(): boolean {
  if (APP_CONFIG.aiTutorEnabled) return true;
  if (typeof window === "undefined") return false;

  try {
    const params = new URLSearchParams(window.location.search);
    const flag = params.get("ai_preview");
    if (flag === PREVIEW_SECRET) {
      window.localStorage.setItem(PREVIEW_KEY, "1");
      stripPreviewParam(params);
      return true;
    }
    if (flag === "0" || flag === "off" || flag === "false") {
      window.localStorage.removeItem(PREVIEW_KEY);
      stripPreviewParam(params);
      return false;
    }
    if (isLocalHost()) return true;
    return window.localStorage.getItem(PREVIEW_KEY) === "1";
  } catch {
    return isLocalHost();
  }
}

export function isPrivatePreviewBannerVisible(): boolean {
  if (APP_CONFIG.aiTutorEnabled || typeof window === "undefined") return false;
  return !isLocalHost() && isAiTutorVisible();
}

export function exitAiPreview(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PREVIEW_KEY);
  } catch {
    // ignore
  }
  window.location.reload();
}
