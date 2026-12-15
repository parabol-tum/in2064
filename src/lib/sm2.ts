export type Rating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface Sm2CardState {
  interval: number; // days
  ease: number;
  reps: number;
  due: number; // epoch ms
  lastReviewed: number;
}

export interface StudyStoreData {
  version: 1;
  reviewed: Record<string, number>;
  wrongBook: Record<string, boolean>;
  notes: Record<string, string>;
  srs: Record<string, Sm2CardState>;
}

const STORAGE_KEY = "tum-in2064-ml-study-v1";
const DAY_MS = 86_400_000;

let onDirtyCloud: (() => void) | null = null;

export function setCloudDirtyHook(fn: () => void): void {
  onDirtyCloud = fn;
}

export function emptyStore(): StudyStoreData {
  return {
    version: 1,
    reviewed: {},
    wrongBook: {},
    notes: {},
    srs: {},
  };
}

export function loadStore(): StudyStoreData {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<StudyStoreData>;
    return {
      version: 1,
      reviewed: parsed.reviewed ?? {},
      wrongBook: parsed.wrongBook ?? {},
      notes: parsed.notes ?? {},
      srs: parsed.srs ?? {},
    };
  } catch {
    return emptyStore();
  }
}

export function saveStore(data: StudyStoreData, notifyCloud = true): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent("ml-study-updated"));
    if (notifyCloud && onDirtyCloud) onDirtyCloud();
  } catch {
    // ignore quota error
  }
}

export function mergeStores(local: StudyStoreData, cloud: Partial<StudyStoreData>): StudyStoreData {
  return {
    version: 1,
    reviewed: { ...(cloud.reviewed ?? {}), ...local.reviewed },
    wrongBook: { ...(cloud.wrongBook ?? {}), ...local.wrongBook },
    notes: { ...(cloud.notes ?? {}), ...local.notes },
    srs: { ...(cloud.srs ?? {}), ...local.srs },
  };
}

export function applySm2(prev: Sm2CardState | undefined, rating: Rating, now = Date.now()): Sm2CardState {
  let ease = prev?.ease ?? 2.5;
  let reps = prev?.reps ?? 0;
  let interval = prev?.interval ?? 0;

  if (rating === 1) {
    reps = 0;
    interval = 1;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    if (reps === 0) {
      interval = rating === 2 ? 1 : rating === 3 ? 1 : 4;
    } else if (reps === 1) {
      interval = rating === 2 ? 2 : rating === 3 ? 6 : 8;
    } else {
      const mult = rating === 2 ? 1.2 : rating === 3 ? ease : ease * 1.3;
      interval = Math.max(1, Math.round(interval * mult));
    }
    reps += 1;
    const q = rating === 2 ? 3 : rating === 3 ? 4 : 5;
    ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  }

  return {
    interval,
    ease: Number(ease.toFixed(2)),
    reps,
    due: now + interval * DAY_MS,
    lastReviewed: now,
  };
}

export function parseNumericInput(raw: string): number | null {
  const s = raw.trim().replace(/,/g, ".").replace(/\s+/g, "");
  if (!s) return null;
  const frac = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (den === 0 || Number.isNaN(num) || Number.isNaN(den)) return null;
    return num / den;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function exportBackupJson(): string {
  return JSON.stringify(loadStore(), null, 2);
}

export function importBackupJson(raw: string): StudyStoreData {
  const parsed = JSON.parse(raw) as Partial<StudyStoreData>;
  const next: StudyStoreData = {
    version: 1,
    reviewed: parsed.reviewed ?? {},
    wrongBook: parsed.wrongBook ?? {},
    notes: parsed.notes ?? {},
    srs: parsed.srs ?? {},
  };
  saveStore(next, true);
  return next;
}
