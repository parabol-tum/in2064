// Local edits are immediate. Firestore shares users/{uid} with other courses.
import { APP_CONFIG } from "../config";
import { emptyStore, loadStore, saveStore, mergeStores, setCloudDirtyHook, type StudyStoreData } from "../sm2";
import { startPresence } from "./presence";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare const firebase: any;

const FB_CDN = "https://www.gstatic.com/firebasejs/10.12.2/";

const loadScript = (src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = reject;
    document.head.appendChild(s);
  });

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

let db: any = null;
const UID_KEY = "tum-in2064-ml-uid-v1";
const CACHE_PREFIX = "tum-in2064-ml-cache-v1:";

function switchOwner(uid: string | null) {
  const prevOwner = localStorage.getItem(UID_KEY);
  if (prevOwner === uid) return;
  const local = loadStore();
  if (prevOwner) localStorage.setItem(CACHE_PREFIX + prevOwner, JSON.stringify(local));

  const cached = uid && localStorage.getItem(CACHE_PREFIX + uid);
  if (prevOwner || cached) {
    // Only unowned progress can be carried into a different account.
    const base = prevOwner ? emptyStore() : local;
    const next = cached ? mergeStores(base, JSON.parse(cached)) : base;
    if (!saveStore(next, false, { replace: true })) throw new Error("Cannot switch local study data");
  }
  if (uid) localStorage.setItem(UID_KEY, uid);
  else localStorage.removeItem(UID_KEY);
}

export type CloudSyncStatus = "signed-out" | "syncing" | "synced" | "error";
export interface CloudState {
  status: CloudSyncStatus;
  uid: string | null;
  email: string | null;
  displayName: string | null;
  lastSyncedAt: number | null;
  dirty: boolean;
  errorMessage: string | null;
}

let state: CloudState = {
  status: "signed-out", uid: null, email: null, displayName: null,
  lastSyncedAt: null, dirty: false, errorMessage: null,
};
let booted = false;
let session = 0;
let revision = 0;
let timer: number | undefined;
let pending: Promise<void> | null = null;
let unsubscribeSnap: (() => void) | null = null;

export function getCloudState(): CloudState {
  return { ...state };
}

function updateState(changes: Partial<CloudState>) {
  state = { ...state, ...changes };
  if (changes.uid !== undefined || changes.status !== undefined) renderAuth();
  window.dispatchEvent(new CustomEvent("ml-cloud-status", { detail: getCloudState() }));
}

function fail(error: unknown) {
  updateState({ status: "error", errorMessage: String(error) });
}

function buildCloudPayload(progress: StudyStoreData): Record<string, unknown> {
  return {
    [APP_CONFIG.firestoreField]: progress,
    mlUpdated: Date.now(),
    lastActiveAt: firebase.firestore.FieldValue.serverTimestamp(),
    retentionPolicyVersion: 1,
  };
}

function readProgress(snap: any): Partial<StudyStoreData> {
  return snap.exists ? snap.data()?.[APP_CONFIG.firestoreField] ?? {} : {};
}

function persist(next: StudyStoreData, previous: StudyStoreData) {
  if (JSON.stringify(next) !== JSON.stringify(previous) && !saveStore(next, false, { replace: true })) {
    throw new Error("Cannot save to browser storage");
  }
}

function listen(docRef: any, token: number) {
  unsubscribeSnap = docRef.onSnapshot((snap: any) => {
    if (session !== token || !snap.exists || snap.metadata?.hasPendingWrites) return;
    try {
      if (localStorage.getItem(UID_KEY) !== state.uid) return;
      const local = loadStore();
      persist(mergeStores(local, readProgress(snap)), local);
    } catch (error) {
      fail(error);
    }
  }, (error: unknown) => {
    if (session !== token) return;
    unsubscribeSnap = null;
    fail(error);
  });
}

async function pullMergePush(uid: string, token: number) {
  const docRef = db.collection("users").doc(uid);
  updateState({ status: "syncing", errorMessage: null });
  try {
    // A snapshot may still be in transit. Read and replace in one transaction so
    // overlapping writes from two devices preserve all progress fields.
    const result = await db.runTransaction(async (tx: any) => {
      const snap = await tx.get(docRef);
      if (session !== token) throw new Error("Account changed");
      if (localStorage.getItem(UID_KEY) !== uid) throw new Error("Account changed in another tab");
      const merged = mergeStores(loadStore(), readProgress(snap));
      tx.set(docRef, buildCloudPayload(merged), {
        mergeFields: [APP_CONFIG.firestoreField, "mlUpdated", "lastActiveAt", "retentionPolicyVersion"],
      });
      return { merged, revision };
    });
    if (session !== token) return;
    if (localStorage.getItem(UID_KEY) !== uid) throw new Error("Account changed in another tab");
    const local = loadStore();
    const dirty = result.revision !== revision;
    // Never restore an older in-flight snapshot over a subsequent local edit.
    const next = mergeStores(local, result.merged);
    persist(next, local);
    localStorage.setItem(CACHE_PREFIX + uid, JSON.stringify(next));
    if (!unsubscribeSnap) listen(docRef, token);
    updateState({ status: dirty ? "syncing" : "synced", lastSyncedAt: Date.now(), dirty });
  } catch (error) {
    if (session === token) fail(error);
  }
}

async function pushNow(): Promise<void> {
  const token = session;
  if (pending) {
    await pending;
    if (session !== token || !state.dirty || state.status === "error") return;
  }
  if (!state.uid || !db || pending) return;
  window.clearTimeout(timer);
  pending = pullMergePush(state.uid, token);
  await pending;
  if (session === token) pending = null;
}

export async function syncCloudNow(): Promise<void> {
  await pushNow();
}

function renderAuth(): void {
  const slots = document.querySelectorAll<HTMLElement>("[data-auth-slot]");
  slots.forEach((el) => {
    if (state.uid) {
      const label = esc(state.email || state.displayName || "Google Account");
      const status = state.status === "error" ? "Sync error" : state.status === "syncing" ? "Saving…" : "Synced";
      el.innerHTML =
        `<span class="auth-pill ${state.status}" title="${label}"><span class="auth-dot"></span>${status}</span>` +
        `<button type="button" class="auth-link" data-signout>Sign out</button>`;
      el.querySelector("[data-signout]")?.addEventListener("click", signOut);
    } else {
      el.innerHTML = `<button type="button" class="auth-btn" data-signin>Sync with Google</button>`;
      el.querySelector("[data-signin]")?.addEventListener("click", triggerCloudSignIn);
    }
  });
}

export function triggerCloudSignIn(): void {
  if (!db || typeof firebase === "undefined") {
    alert("Firebase Auth is still loading or blocked by your network. Check your connection and try again.");
    return;
  }
  const provider = new firebase.auth.GoogleAuthProvider();
  firebase
    .auth()
    .signInWithPopup(provider)
    .catch((e: any) => {
      const code = e?.code ?? "";
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        firebase.auth().signInWithRedirect(provider).catch((err: any) => {
          alert("Google sign-in redirect failed: " + (err?.message ?? err));
        });
        return;
      }
      if (code === "auth/unauthorized-domain") {
        const host = window.location.hostname;
        const hint =
          host === "127.0.0.1"
            ? 'Open http://localhost:4321 instead of 127.0.0.1, or add "127.0.0.1" in Firebase Console -> Authentication -> Settings -> Authorized domains.'
            : `Add "${host}" in Firebase Console (i2dl-c79f8) -> Authentication -> Settings -> Authorized domains.`;
        alert(`Google sign-in blocked for domain "${host}".\n\nFix: ${hint}`);
        return;
      }
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        alert("Google sign-in failed: " + (e?.message ?? e));
      }
    });
}

export const signIn = triggerCloudSignIn;

function stopSession() {
  session++;
  window.clearTimeout(timer);
  unsubscribeSnap?.();
  unsubscribeSnap = null;
  pending = null;
}

async function signOut() {
  const token = session;
  if (state.dirty || pending) await pushNow();
  if (session !== token) return;
  if (state.dirty && !window.confirm("Changes are still local. Sign out without backing them up?")) return;
  stopSession();
  try {
    await firebase.auth().signOut();
  } catch (error) {
    fail(error);
  }
}

export async function bootCloudAndPresence(): Promise<void> {
  if (booted || typeof window === "undefined") return;
  booted = true;

  window.addEventListener("ml-storage-error", () => {
    fail("Browser storage unavailable. Your last edit was not saved.");
  });
  setCloudDirtyHook(() => {
    revision++;
    if (!state.uid) {
      updateState({ dirty: true });
      return;
    }
    updateState({ dirty: true, status: "syncing", errorMessage: null });
    window.clearTimeout(timer);
    timer = window.setTimeout(pushNow, 1500);
  });

  const cfg = APP_CONFIG.firebase;
  if (!cfg.apiKey) return;

  try {
    await loadScript(FB_CDN + "firebase-app-compat.js");
    const extras = [
      loadScript(FB_CDN + "firebase-auth-compat.js"),
      loadScript(FB_CDN + "firebase-firestore-compat.js"),
    ];
    if (cfg.databaseURL) extras.push(loadScript(FB_CDN + "firebase-database-compat.js"));
    await Promise.all(extras);

    if (!firebase.apps?.length) {
      firebase.initializeApp(cfg);
    }
    db = firebase.firestore();

    if (cfg.databaseURL) {
      startPresence(APP_CONFIG.presencePath);
    }

    firebase
      .auth()
      .getRedirectResult()
      .catch((e: any) => {
        if (e?.code === "auth/unauthorized-domain") {
          console.warn("Firebase unauthorized domain:", window.location.hostname);
        }
      });

    firebase.auth().onAuthStateChanged((user: any) => {
      window.dispatchEvent(new Event("parabol-auth-change"));
      stopSession();
      try {
        switchOwner(user?.uid ?? null);
      } catch (error) {
        // Never start a transaction with ambiguous local ownership.
        updateState({ uid: null, email: null, displayName: null, dirty: false,
          lastSyncedAt: null, status: "error", errorMessage: String(error) });
        return;
      }
      updateState({
        uid: user?.uid ?? null,
        email: user?.email ?? null,
        displayName: user?.displayName ?? null,
        status: user ? "syncing" : "signed-out",
        dirty: !!user, lastSyncedAt: null, errorMessage: null,
      });
      if (user) void pushNow();
    });

    window.setInterval(() => {
      if (state.uid && state.status === "error") void pushNow();
    }, 30_000);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.dirty) void pushNow();
    });
    window.addEventListener("focus", () => {
      if (state.uid && !pending && (!unsubscribeSnap || state.status === "error")) void pushNow();
    });
    window.addEventListener("beforeunload", () => {
      if (state.dirty) void pushNow();
    });
  } catch (e) {
    console.warn("Firebase init skipped:", e);
  }
}
