<template>
  <dialog ref="box" class="invitation" aria-labelledby="invite-title" @close="clearCode">
    <small>Parabol · IN2064</small>
    <h2 id="invite-title">{{ result === "accepted" ? "Invitation confirmed" : "A classmate invited you" }}</h2>
    <p v-if="result === 'accepted'" role="status">
      Your classmate has unlocked four extra answers. You have one free AI answer of your own.
    </p>
    <p v-else-if="result === 'unavailable'" role="status">
      This invitation is no longer available. Only new Parabol accounts can confirm within one hour of opening the link. An account can confirm only once.
    </p>
    <template v-else>
      <p>Study IN2064 with free exercises and one AI answer per account.</p>
      <p>Signing in to Parabol for the first time? Confirm within one hour to give your classmate four extra answers. We link your accounts for this reward without showing them your name or email. No purchase or question required.</p>
      <p v-if="!receipt" role="status">{{ warning ? "Refresh the page to try again." : "Checking invitation…" }}</p>
      <button v-else-if="!signedIn" class="confirm" @click="signIn">Sign in with Google</button>
      <button v-else class="confirm" :disabled="busy" @click="accept">{{ busy ? "Confirming…" : "Confirm invitation" }}</button>
      <p v-if="warning" role="alert">{{ warning }}</p>
    </template>
    <button @click="box?.close()">{{ result ? "Explore the course" : "Continue without confirming" }}</button>
  </dialog>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { signIn } from "../lib/client/cloud";
import { beginTutorInvite, currentUser, tutorRequest } from "../lib/client/tutor";
const box = ref<HTMLDialogElement>();
const signedIn = ref(false);
const result = ref("");
const warning = ref("");
const busy = ref(false);
let code = "";
const receipt = ref("");
const storeKey = "parabol.in2064.invite";
const sync = () => { signedIn.value = !!currentUser(); };
function clearCode() {
  if (location.hash === "#invite=" + code) history.replaceState(history.state, "", location.pathname + location.search);
  try { sessionStorage.removeItem(storeKey); } catch { /* optional redirect recovery */ }
  code = receipt.value = "";
}
async function accept() {
  if (busy.value || !code || !receipt.value) return;
  busy.value = true;
  warning.value = "";
  try {
    const data = await tutorRequest("invite", { code, receipt: receipt.value });
    result.value = data.accepted ? "accepted" : "unavailable";
  } catch (err) {
    warning.value = (err as Error).message;
  } finally { busy.value = false; }
}
async function readCode() {
  const match = /^#invite=([0-9a-f]{32})$/.exec(location.hash);
  if (!match || busy.value) return;
  code = match[1];
  warning.value = result.value = "";
  sync();
  if (!box.value?.open) box.value?.showModal();
  receipt.value = "";
  const selectedCode = code;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storeKey) || "null");
    if (saved?.code === code && saved.expires > Date.now()) {
      receipt.value = saved.receipt;
      return;
    }
  } catch { /* session storage is optional */ }
  try {
    const visit = await beginTutorInvite(selectedCode);
    if (selectedCode !== code) return;
    if (!visit) { result.value = "unavailable"; return; }
    receipt.value = visit;
    try {
      sessionStorage.setItem(storeKey, JSON.stringify({code, receipt:visit, expires:Date.now()+3600000}));
    } catch { /* popup sign-in still works */ }
  } catch {
    warning.value = "We couldn’t check this invitation.";
  }
}
onMounted(() => {
  readCode();
  window.addEventListener("parabol-auth-change", sync);
  window.addEventListener("hashchange", readCode);
});
onUnmounted(() => {
  window.removeEventListener("parabol-auth-change", sync);
  window.removeEventListener("hashchange", readCode);
});
</script>
<style scoped>
.invitation{box-sizing:border-box;margin:auto;padding:26px;border:1px solid #dbe1e7;border-radius:18px;width:min(420px,94vw);background:#fdfcf9;color:#172534}
.invitation::backdrop{background:#11223866;backdrop-filter:blur(3px)}
small{color:#175996;font:600 12px var(--font-mono);text-transform:uppercase;letter-spacing:1px}
h2{font:500 32px/1.12 var(--font-serif);margin:14px 0}
p,button{font:400 15px/1.5 var(--font-sans,system-ui);color:#475667}
button{display:block;padding:11px;width:100%;border:0;background:none;cursor:pointer}
.confirm{background:#175996;border-radius:10px;color:white;font-weight:600}
</style>
