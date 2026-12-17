// Cloud sync (Firebase Auth + Firestore) & live online presence (RTDB).
// localStorage remains primary for instant offline-capable speed; cloud sync
// batches updates every 30s and on tab hide, stored under `users/{uid}.mlProgress`
// so it coexists cleanly with I2DL progress on the same Firebase project.

import { APP_CONFIG } from "../config";
import { loadStore, saveStore, mergeStores, setCloudDirtyHook } from "../sm2";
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
let uid: string | null = null;
let ready = false;
let dirty = false;
let booted = false;

function buildCloudPayload(): Record<string, unknown> {
  return {
    [APP_CONFIG.firestoreField]: loadStore(),
    mlUpdated: Date.now(),
    lastActiveAt: firebase.firestore.FieldValue.serverTimestamp(),
    retentionPolicyVersion: 1,
  };
}

function pushNow(): void {
  if (!ready || !uid || !db) return;
  dirty = false;
  db.collection("users")
    .doc(uid)
    .set(buildCloudPayload(), { merge: true })
    .catch(() => {
      dirty = true;
    });
}

async function pullMergePush(): Promise<void> {
  if (!uid || !db) return;
  try {
    const docRef = db.collection("users").doc(uid);
    const snap = await docRef.get();
    const cloud = snap.exists ? snap.data()?.[APP_CONFIG.firestoreField] ?? {} : {};
    const merged = mergeStores(loadStore(), cloud);
    saveStore(merged, false);
    await docRef.set(buildCloudPayload(), { merge: true });
  } catch (e) {
    console.warn("ML cloud pull failed", e);
  }
}

function renderAuth(user: any): void {
  const slots = document.querySelectorAll<HTMLElement>("[data-auth-slot]");
  slots.forEach((el) => {
    if (user) {
      const label = esc(user.email || user.displayName || "Synced");
      el.innerHTML =
        `<span class="auth-pill synced" title="${label}"><span class="auth-dot"></span>Synced</span>` +
        `<button type="button" class="auth-link" data-signout>Sign out</button>`;
      el.querySelector("[data-signout]")?.addEventListener("click", () => signOut());
    } else {
      el.innerHTML = `<button type="button" class="auth-btn" data-signin>Sync with Google</button>`;
      el.querySelector("[data-signin]")?.addEventListener("click", () => signIn());
    }
  });
}

function signIn(): void {
  if (typeof firebase === "undefined") {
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

function signOut(): void {
  if (dirty) pushNow();
  if (typeof firebase !== "undefined") firebase.auth().signOut();
}

export async function bootCloudAndPresence(): Promise<void> {
  if (booted || typeof window === "undefined") return;
  booted = true;

  setCloudDirtyHook(() => {
    dirty = true;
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

    firebase.auth().onAuthStateChanged(async (user: any) => {
      if (user) {
        uid = user.uid;
        ready = true;
        await pullMergePush();
        renderAuth(user);
      } else {
        uid = null;
        ready = false;
        renderAuth(null);
      }
    });

    window.setInterval(() => {
      if (dirty) pushNow();
    }, 30_000);

    window.addEventListener("visibilitychange", () => {
      if (document.hidden && dirty) pushNow();
    });
    window.addEventListener("beforeunload", () => {
      if (dirty) pushNow();
    });
  } catch (e) {
    console.warn("Firebase init skipped:", e);
  }
}
