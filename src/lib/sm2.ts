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
  savedIds: Record<string, true>;
  // Keep removals across cloud map merges, which can leave old keys behind.
  savedChanges: Record<string, { at: number; saved: boolean }>;
  reviewed: Record<string, number>;
  wrongBook: Record<string, boolean>;
  notes: Record<string, string>;
  srs: Record<string, Sm2CardState>;
}

const LEGACY_PINS = "parabol-in2064-a4-pins-v1";
const STORAGE_KEY = "tum-in2064-ml-study-v1";
const DAY_MS = 86_400_000;

if (typeof window !== "undefined") {
  const target = window as Window & { mlStudyListenerInstalled?: boolean };
  if (!target.mlStudyListenerInstalled) {
    target.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) notifyUpdate(false);
    });
    target.mlStudyListenerInstalled = true;
  }
}

let onDirtyCloud: (() => void) | null = null;

export function setCloudDirtyHook(fn: () => void): void {
  onDirtyCloud = fn;
}

export function emptyStore(): StudyStoreData {
  return {
    version: 1,
    savedIds: {},
    savedChanges: {},
    reviewed: {},
    wrongBook: {},
    notes: {},
    srs: {},
  };
}

export function loadStore(): StudyStoreData {
  if (typeof window === "undefined") return emptyStore();
  let store = emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) store = mergeStores(store, JSON.parse(raw));
    const legacy = window.localStorage.getItem(LEGACY_PINS);
    if (legacy) {
      const pins: unknown = JSON.parse(legacy);
      if (Array.isArray(pins)) {
        for (const id of pins) {
          if (typeof id === "string" && /^[FMS]\d+(?:\.\d+)?$/.test(id) && !store.savedChanges[id]) {
            setSaved(store, id, true);
          }
        }
        // Persist before removing the old key, and remove before notifying listeners.
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        window.localStorage.removeItem(LEGACY_PINS);
        notifyUpdate(true);
      }
    }
  } catch {
    // Keep readable progress even if legacy data is corrupt or storage is full.
  }
  return store;
}

function notifyUpdate(notifyCloud: boolean) {
  window.dispatchEvent(new CustomEvent("ml-study-updated"));
  if (notifyCloud) onDirtyCloud?.();
}

export function getSavedIds(store: StudyStoreData): Set<string> {
  return new Set(Object.keys(store.savedIds ?? {}));
}

export function setSaved(store: StudyStoreData, id: string, saved: boolean): void {
  if (saved) store.savedIds[id] = true;
  else delete store.savedIds[id];
  const at = Math.max(Date.now(), (store.savedChanges[id]?.at ?? 0) + 1);
  store.savedChanges[id] = { at, saved };
}

export function toggleSavedId(id: string): boolean {
  const store = loadStore();
  const saved = !store.savedIds[id];
  setSaved(store, id, saved);
  saveStore(store);
  return saved;
}

export function saveStore(
  data: StudyStoreData,
  notifyCloud = true,
  options?: { replace?: boolean },
): void {
  if (typeof window === "undefined") return;
  try {
    // A later save in another tab may still be waiting for its storage event.
    // Only reconcile A4 saves so deleted notes and progress stay deleted.
    const next = options?.replace ? data : { ...data, ...mergeSaved(data, loadStore()) };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    notifyUpdate(notifyCloud);
  } catch {
    // ignore quota error
  }
}

function mergeSaved(local: StudyStoreData, other: Partial<StudyStoreData>) {
  const savedIds = { ...other.savedIds, ...local.savedIds };
  const savedChanges = { ...other.savedChanges };
  for (const [id, change] of Object.entries(local.savedChanges ?? {})) {
    if (change.at >= (savedChanges[id]?.at ?? 0)) savedChanges[id] = change;
  }
  for (const [id, change] of Object.entries(savedChanges)) {
    if (change.saved) savedIds[id] = true;
    else delete savedIds[id];
  }
  return { savedIds, savedChanges };
}

export function mergeStores(local: StudyStoreData, cloud: Partial<StudyStoreData>): StudyStoreData {
  return {
    version: 1,
    ...mergeSaved(local, cloud),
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

export interface AonGroupResult {
  group: string;
  exact: boolean;
  earned: number;
  total: number;
}

export interface AonScoreSummary {
  grouped: boolean;
  earned: number;
  total: number;
  exact: boolean;
  parts: AonGroupResult[];
}

export function scoreAonOptions(
  options: { correct: boolean; group?: string; groupPoints?: number }[] | undefined,
  selected: Record<number, boolean> | undefined
): AonScoreSummary {
  if (!options || options.length === 0) {
    return { grouped: false, earned: 0, total: 1, exact: false, parts: [] };
  }
  const hasGroups = options.some((o) => !!o.group);
  if (!hasGroups) {
    const exact = options.every((o, i) => !!selected?.[i] === o.correct);
    return { grouped: false, earned: exact ? 1 : 0, total: 1, exact, parts: [] };
  }
  const order: string[] = [];
  const buckets = new Map<string, { idx: number; correct: boolean; points?: number }[]>();
  options.forEach((o, idx) => {
    const key = o.group ?? "Other";
    if (!buckets.has(key)) {
      order.push(key);
      buckets.set(key, []);
    }
    buckets.get(key)!.push({ idx, correct: o.correct, points: o.groupPoints });
  });
  let earned = 0;
  let total = 0;
  const parts: AonGroupResult[] = order.map((group) => {
    const items = buckets.get(group)!;
    const pts = items.find((it) => it.points !== undefined)?.points ?? 1;
    const exact = items.every((it) => !!selected?.[it.idx] === it.correct);
    total += pts;
    if (exact) earned += pts;
    return { group, exact, earned: exact ? pts : 0, total: pts };
  });
  return { grouped: true, earned, total, exact: earned === total, parts };
}

export function exportBackupJson(): string {
  return JSON.stringify(loadStore(), null, 2);
}

export function importBackupJson(raw: string): StudyStoreData {
  const parsed = JSON.parse(raw) as Partial<StudyStoreData>;
  const next = mergeStores(emptyStore(), parsed);
  if (!parsed.savedIds && !parsed.savedChanges) {
    // Backups from before the A4 toolkit only restore study progress.
    const { savedIds, savedChanges } = loadStore();
    Object.assign(next, { savedIds, savedChanges });
  }
  saveStore(next, true, { replace: true });
  return next;
}
