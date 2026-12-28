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
  reviewedChanges?: Record<string, { at: number; reviewedAt: number | null }>;
  wrongBook: Record<string, boolean>;
  wrongChanges?: Record<string, { at: number; wrong: boolean }>;
  resetAt?: number;
  notes: Record<string, string>;
  noteChanges?: Record<string, { at: number; text: string }>;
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
    reviewedChanges: {},
    wrongBook: {},
    wrongChanges: {},
    notes: {},
    noteChanges: {},
    srs: {},
  };
}

// ExamSimulator still edits the two maps directly. Compare with its own
// snapshot, never with another tab's potentially newer storage.
const loadedProgress = new WeakMap<StudyStoreData, Pick<StudyStoreData, "reviewed" | "wrongBook">>();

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
  loadedProgress.set(store, { reviewed: { ...store.reviewed }, wrongBook: { ...store.wrongBook } });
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
): boolean {
  if (typeof window === "undefined") return false;
  try {
    // A later save in another tab may still be waiting for its storage event.
    const previous = options?.replace ? null : loadStore();
    const original = loadedProgress.get(data);
    if (previous && original) {
      for (const [id, time] of Object.entries(data.reviewed)) {
        if (time !== original.reviewed[id] && time !== data.reviewedChanges?.[id]?.reviewedAt) {
          setReviewed(data, id, true);
        }
      }
      for (const id of Object.keys({ ...original.wrongBook, ...data.wrongBook })) {
        const wrong = !!data.wrongBook[id];
        if (wrong !== !!original.wrongBook[id] && wrong !== data.wrongChanges?.[id]?.wrong) {
          setWrong(data, id, wrong);
        }
      }
    }
    const next = previous ? mergeStores(data, previous) : data;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    notifyUpdate(notifyCloud);
    return true;
  } catch {
    window.dispatchEvent(new CustomEvent("ml-storage-error"));
    return false;
  }
}

function nextTime(store: StudyStoreData, last = 0) {
  return Math.max(Date.now(), last + 1, (store.resetAt ?? 0) + 1);
}

export function setReviewed(store: StudyStoreData, id: string, reviewed: boolean): void {
  const changes = (store.reviewedChanges ??= {});
  const at = nextTime(store, changes[id]?.at ?? store.reviewed[id]);
  if (reviewed) store.reviewed[id] = at;
  else delete store.reviewed[id];
  changes[id] = { at, reviewedAt: reviewed ? at : null };
}

export function setWrong(store: StudyStoreData, id: string, wrong: boolean): void {
  const changes = (store.wrongChanges ??= {});
  const at = nextTime(store, changes[id]?.at);
  if (wrong) store.wrongBook[id] = true;
  else delete store.wrongBook[id];
  changes[id] = { at, wrong };
}

export function resetStudyProgress(store: StudyStoreData): StudyStoreData {
  const next = emptyStore();
  next.savedIds = { ...store.savedIds };
  next.savedChanges = { ...store.savedChanges };
  next.resetAt = Math.max(Date.now(), (store.resetAt ?? 0) + 1);
  // A rating and reset can share a millisecond. Logical edit clocks can
  // also run ahead of Date.now() after several consecutive toggles.
  for (const card of Object.values(store.srs)) {
    next.resetAt = Math.max(next.resetAt, card.lastReviewed + 1);
  }
  for (const time of Object.values(store.reviewed)) {
    next.resetAt = Math.max(next.resetAt, time + 1);
  }
  for (const change of Object.values(store.wrongChanges ?? {})) {
    next.resetAt = Math.max(next.resetAt, change.at);
  }
  next.noteChanges = { ...store.noteChanges };
  for (const id of Object.keys(store.notes)) {
    const at = Math.max(next.resetAt, (store.noteChanges?.[id]?.at ?? 0) + 1);
    next.noteChanges[id] = { at, text: "" };
  }
  return next;
}

export function setNote(store: StudyStoreData, id: string, text: string): void {
  const value = text.trim() ? text : "";
  if (value) store.notes[id] = value;
  else delete store.notes[id];
  const changes = (store.noteChanges ??= {});
  const at = nextTime(store, changes[id]?.at);
  changes[id] = { at, text: value };
}

// Equal clocks must converge in either merge order. Prefer deletion on ties.
function latest<T extends { at: number }>(
  left: Record<string, T> = {}, right: Record<string, T> = {},
  prefer: (a: T, b: T) => boolean,
) {
  const result = { ...left };
  for (const [id, b] of Object.entries(right)) {
    const a = result[id];
    if (!a || b.at > a.at || (b.at === a.at && prefer(b, a))) result[id] = b;
  }
  return result;
}

export function mergeNotes(local: StudyStoreData, other: Partial<StudyStoreData>,
  resetAt = Math.max(local.resetAt ?? 0, other.resetAt ?? 0)) {
  // Legacy notes have no timestamp. Any recorded change, including deletion, wins.
  const notes: Record<string, string> = {};
  if (!resetAt) {
    Object.assign(notes, local.notes);
    for (const [id, text] of Object.entries(other.notes ?? {})) {
      if (!notes[id] || text > notes[id]) notes[id] = text;
    }
  }
  const noteChanges = latest(local.noteChanges, other.noteChanges, (a, b) => a.text < b.text);
  for (const [id, change] of Object.entries(noteChanges)) {
    if (resetAt && change.at <= resetAt && change.text) delete noteChanges[id];
    else if (change.text.trim()) notes[id] = change.text;
    else delete notes[id];
  }
  return { notes, noteChanges };
}

function mergeSaved(local: StudyStoreData, other: Partial<StudyStoreData>) {
  const savedIds = { ...other.savedIds, ...local.savedIds };
  const savedChanges = latest(local.savedChanges, other.savedChanges, a => !a.saved);
  for (const [id, change] of Object.entries(savedChanges)) {
    if (change.saved) savedIds[id] = true;
    else delete savedIds[id];
  }
  return { savedIds, savedChanges };
}

export function mergeStores(local: StudyStoreData, cloud: Partial<StudyStoreData>): StudyStoreData {
  const resetAt = Math.max(local.resetAt ?? 0, cloud.resetAt ?? 0);
  const reviewed: StudyStoreData["reviewed"] = {};
  const reviewedChanges = latest(local.reviewedChanges, cloud.reviewedChanges,
    (a, b) => a.reviewedAt === null || (b.reviewedAt !== null && a.reviewedAt > b.reviewedAt));
  const wrongBook: StudyStoreData["wrongBook"] = {};
  const wrongChanges = latest(local.wrongChanges, cloud.wrongChanges, a => !a.wrong);
  const srs: StudyStoreData["srs"] = {};
  for (const source of [local, cloud]) {
    for (const [id, time] of Object.entries(source.reviewed ?? {})) {
      if (time >= resetAt) reviewed[id] = Math.max(time, reviewed[id] ?? 0);
    }
    if (!resetAt) {
      for (const [id, wrong] of Object.entries(source.wrongBook ?? {})) {
        if (wrong) wrongBook[id] = true;
      }
    }
    for (const [id, card] of Object.entries(source.srs ?? {})) {
      if (card.lastReviewed < resetAt) continue;
      const prev = srs[id];
      if (!prev || card.lastReviewed > prev.lastReviewed ||
          (card.lastReviewed === prev.lastReviewed && compareCards(card, prev) > 0)) srs[id] = card;
    }
  }
  for (const [id, change] of Object.entries(reviewedChanges)) {
    if (resetAt && change.at <= resetAt) {
      delete reviewedChanges[id];
      delete reviewed[id];
    } else if (change.reviewedAt === null) delete reviewed[id];
    else reviewed[id] = change.reviewedAt;
  }
  for (const [id, change] of Object.entries(wrongChanges)) {
    if (resetAt && change.at <= resetAt) delete wrongChanges[id];
    else if (change.wrong) wrongBook[id] = true;
    else delete wrongBook[id];
  }
  return {
    version: 1,
    resetAt,
    ...mergeSaved(local, cloud),
    reviewed, reviewedChanges, wrongBook, wrongChanges,
    ...mergeNotes(local, cloud, resetAt),
    srs,
  };
}

function compareCards(a: Sm2CardState, b: Sm2CardState) {
  return a.due - b.due || a.interval - b.interval || a.reps - b.reps || a.ease - b.ease;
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
  if (parsed?.version !== 1 || !parsed.notes ||
      Object.values(parsed.notes).some(text => typeof text !== "string") ||
      Object.values(parsed.noteChanges ?? {}).some(c =>
        !Number.isSafeInteger(c?.at) || typeof c.text !== "string")) {
    throw new Error("Invalid IN2064 backup");
  }
  // Import into this account without discarding unrelated progress or newer edits.
  const next = mergeStores(loadStore(), parsed);
  if (!saveStore(next, true, { replace: true })) throw new Error("Browser storage unavailable");
  return next;
}
