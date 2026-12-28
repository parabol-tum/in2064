// A public origin supplied at build time. Never send a Firebase token to a user-editable model endpoint.
const origin = import.meta.env.PUBLIC_TUTOR_API?.trim().replace(/\/$/, "") ?? "";
export const hostedAvailable = /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(origin) ||
  (import.meta.env.DEV && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin));

type User = { uid: string; getIdToken(): Promise<string> };
declare const firebase: { apps: unknown[]; auth(): {currentUser: User | null} };
export function currentUser() {
  return typeof firebase !== "undefined" && firebase.apps?.length ? firebase.auth().currentUser : null;
}

export interface Access {
  trialUsed: number;
  trialLimit: number;
  inviteCode: string | null;
  day: string;
  until: number;
  billing: boolean;
  sandbox: boolean;
  answers: number;
  passLimit: number;
  demo?: boolean;
}

// Start a one-hour, per-tab receipt before Google sign-in. The server checks
// Firebase account creation on confirmation. Nothing is awarded on a visit.
export async function beginTutorInvite(code: string) {
  if (!hostedAvailable) return null;
  const response = await fetch(origin + "/invite/visit", {
    method: "POST", redirect: "error", referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }),
  });
  if (!response.ok) throw Error("Invite unavailable");
  return (await response.json() as { receipt: string | null }).receipt;
}

export async function tutorRequest(path: "access" | "ask" | "checkout" | "invite", body: object, signal?: AbortSignal) {
  const user = currentUser();
  if (!user || !hostedAvailable) throw Error("Sign in with Google to use Parabol.");
  const token = await user.getIdToken();
  const res = await fetch(origin + "/" + path, {
    method: "POST", redirect: "error", signal, referrerPolicy: "no-referrer",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await res.json() as Access & { answer?: string; url?: string; error?: string; processing?: boolean; accepted?: boolean };
  if (currentUser()?.uid !== user.uid) throw Error("Account changed. Please retry.");
  if (res.ok || (res.status === 402 && result.error === "trial_limit") ||
      (res.status === 429 && result.error === "pass_limit")) return result;
  if (res.status === 401) throw Error("Sign in again with a verified Google account.");
  if (res.status === 403 && result.error === "private_preview") {
    throw Error("Private test mode: sign in with an authorized tester Google account.");
  }
  if (res.status === 409) throw Error("Another question is being answered. Try again shortly.");
  if (res.status === 429) throw Error(result.error === "capacity"
    ? "The tutor has reached its daily service limit. Try again tomorrow or use your own key."
    : "Too many requests. Wait a minute and try again.");
  if (res.status === 400) throw Error("Try a shorter question, smaller photo or new conversation.");
  if (res.status === 502) throw Error("No answer returned. Your allowance is unchanged.");
  throw Error("The tutor service is unavailable. Try again shortly.");
}
