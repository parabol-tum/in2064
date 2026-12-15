// Live "students studying right now" indicator via Firebase Realtime Database.
// Mirrors i2dl-exam-qa's proven heartbeat + rolling 5-minute freshness window
// + onDisconnect().remove() cleanup.

/* eslint-disable @typescript-eslint/no-explicit-any */
declare const firebase: any;

const HEARTBEAT_MS = 60_000;
const ACTIVE_WINDOW_MS = 5 * 60_000;

let started = false;

function hide(): void {
  const el = document.getElementById("presence-bar");
  if (!el) return;
  el.textContent = "";
  el.classList.remove("show");
}

function render(n: number): void {
  const el = document.getElementById("presence-bar");
  if (!el || n < 1) {
    hide();
    return;
  }
  const others = Math.max(0, n - 1);
  el.innerHTML =
    `<span class="presence-dot" aria-hidden="true"></span>` +
    (others > 0
      ? `${others} ${others === 1 ? "other TUM student is" : "other TUM students are"} studying right now`
      : "You're studying live right now — keep going");
  el.classList.add("show");
}

export function startPresence(path = "presence"): void {
  if (started) return;
  started = true;

  try {
    const dbRT = firebase.database();
    const listRef = dbRT.ref(path);
    const connRef = dbRT.ref(".info/connected");
    const recentRef = listRef
      .orderByChild("t")
      .startAt(Date.now() - ACTIVE_WINDOW_MS);

    let joined = false;
    let myRef: any = null;
    let heartbeatId: number | undefined;
    let latestSnapshot: any = null;

    const stopHeartbeat = (): void => {
      if (heartbeatId !== undefined) window.clearInterval(heartbeatId);
      heartbeatId = undefined;
    };

    const renderSnapshot = (snap: any): void => {
      if (!joined) {
        hide();
        return;
      }
      const cutoff = Date.now() - ACTIVE_WINDOW_MS;
      let active = 0;
      snap.forEach((child: any) => {
        const ts = child.child("t").val();
        if (typeof ts === "number" && ts >= cutoff) active += 1;
      });
      render(active);
    };

    recentRef.on(
      "value",
      (snap: any) => {
        latestSnapshot = snap;
        renderSnapshot(snap);
      },
      () => hide(),
    );

    const freshnessId = window.setInterval(() => {
      if (latestSnapshot) renderSnapshot(latestSnapshot);
    }, HEARTBEAT_MS);

    connRef.on("value", (snap: any) => {
      if (snap.val() !== true) {
        joined = false;
        myRef = null;
        stopHeartbeat();
        hide();
        return;
      }
      if (myRef) return;

      const connectionRef = listRef.push();
      myRef = connectionRef;

      connectionRef
        .onDisconnect()
        .remove()
        .then(() => connectionRef.set({ t: firebase.database.ServerValue.TIMESTAMP }))
        .then(() => {
          if (myRef !== connectionRef) return;
          joined = true;
          if (latestSnapshot) renderSnapshot(latestSnapshot);
          heartbeatId = window.setInterval(() => {
            connectionRef
              .update({ t: firebase.database.ServerValue.TIMESTAMP })
              .catch(() => undefined);
          }, HEARTBEAT_MS);
        })
        .catch(() => {
          if (myRef === connectionRef) myRef = null;
          joined = false;
          hide();
        });
    });

    window.addEventListener("pagehide", (event: PageTransitionEvent) => {
      if (event.persisted) return;
      window.clearInterval(freshnessId);
      stopHeartbeat();
      if (myRef) myRef.remove().catch(() => undefined);
    });
  } catch {
    started = false;
    hide();
  }
}
