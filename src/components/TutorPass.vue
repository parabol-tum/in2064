<template>
  <section v-if="standalone && !pageAllowed" class="offer page private-gate" aria-labelledby="pass-private-title">
    <div class="top"><span>Parabol &nbsp; / &nbsp; IN2064 Study Pass</span></div>
    <div class="private-body">
      <h1 id="pass-private-title" class="headline">Private Preview Only</h1>
      <p class="sub">
        The Parabol AI Tutor and Study Pass are currently in private testing and not yet open publicly.
        All 10 IN2064 modules, 11 visual labs, past exams, cheat sheets, and mock exams remain 100% free.
      </p>
      <a class="pay" :href="url('/')">Back to the free course</a>
    </div>
  </section>
  <component v-else :is="standalone ? 'section' : 'dialog'" ref="box" class="offer" :class="{page:standalone}" :aria-labelledby="titleId" @cancel="dismiss">
    <div class="top"><span>Parabol &nbsp; / &nbsp; IN2064 Study Pass</span>
      <button v-if="!standalone" aria-label="Close plans" @click="dismiss">×</button>
    </div>
    <div class="spread">
      <div class="pitch">
        <component :is="standalone ? 'h1' : 'h2'" :id="titleId" class="headline">
          {{ exhausted ? 'Keep going on this problem.' : 'Study smarter for IN2064 with Parabol.' }}
        </component>
        <p class="sub">Ask right on the problem. Check a wrong answer, upload your working or try a variation without copying the question into another chat.</p>
        <aside class="example" aria-label="Example exchange">
          <span>Example &nbsp; / &nbsp; Ridge regression</span>
          <strong>“I got λw. Where did the 2 come from?”</strong>
          <p>Look at the penalty. The derivative of <em>λw²</em> is <em>2λw</em>. Your answer would fit <em>½λw²</em>.</p>
        </aside>
        <ul>
          <li>Ask for a first step before seeing the solution.</li>
          <li>Check handwritten steps from a photo.</li>
          <li>Try the same skill with different numbers.</li>
        </ul>
        <small>Independent practice tool. AI feedback can be wrong. Marks are estimates where practice points are supplied.</small>
      </div>
      <div class="order">
        <div v-if="access?.until" role="status">
          <h2>Your pass is active</h2>
          <p>Use Ask AI on a practice problem. Signed in on another device? Use the same Google account.</p>
          <a class="pay" :href="url('/')">Back to the course</a>
        </div>
        <div v-else-if="pending" role="status">
          <h2>Confirming payment…</h2>
          <p>{{ delayed ? 'Order confirmation is taking longer than usual. Reopen Ask AI with this Google account to refresh your access.' : 'Your pass will open automatically as soon as we verify your order.' }}</p>
          <p>Please don’t pay again.</p>
        </div>
        <template v-else>
          <p v-if="exhausted && access?.trialLimit === 5">You’ve used all five trial answers. Get a pass to keep asking.</p>
          <section v-else-if="access?.inviteCode" class="share-box">
            <strong>{{ exhausted ? "Free answer used. Get 4 more." : "Try one answer free. Unlock 4 more." }}</strong>
            <p>Share Parabol with a classmate. When a new user signs in to Parabol through your link and confirms within an hour, you get five answers in total. One reward per account.</p>
            <div class="share-actions">
              <button v-if="nativeShare" @click="share" :disabled="busy">Share</button>
              <button @click="copy" :disabled="busy">{{ copied ? "Link copied" : "Copy invite link" }}</button>
              <button v-if="showLink" @click="refresh" :disabled="busy || checking">{{ checking ? "Checking…" : "Check reward" }}</button>
            </div>
            <input v-if="showLink" class="invite-url" aria-label="Invitation link" readonly :value="inviteUrl" @focus="selectLink" />
            <small v-if="feedback" role="status">{{ feedback }}</small>
          </section>
          <p v-else-if="access?.trialLimit === 5" role="status">Invite confirmed. You have {{ access.trialLimit - access.trialUsed }} of five free answers left.</p>
          <p v-else>One free AI answer per account. Invite a new Parabol user for five in total. The question bank stays free.</p>
          <fieldset :disabled="busy">
            <legend>Choose your study period</legend>
            <label v-for="option in options" :key="option.id" :class="{picked:plan===option.id}">
              <input type="radio" :name="titleId" :value="option.id" v-model="plan" @change="warning = ''" />
              <span class="period">
                <strong>{{ option.title }}</strong>
                <small v-if="localPreview && option.id === 'semester'" class="saving">Save {{ savings }}% vs 6 monthly passes</small>
                <small v-else>{{ option.detail }}</small>
              </span>
              <b>
                <s v-if="localPreview && option.id === 'semester'" aria-label="Total for six monthly passes">{{ euros(sixMonths) }}</s>
                {{ option.price }}
              </b>
            </label>
          </fieldset>
          <p class="terms">Passes include up to {{ access?.passLimit ?? 20 }} answers per Berlin day, counting any trial answers used that day. No API key required. Service limits apply.</p>
          <button v-if="access?.billing" class="pay" :disabled="busy" @click="buy">
            {{ busy ? 'Opening checkout…' : (access.demo ? 'Simulate payment' : access.sandbox ? 'Test checkout' : 'Get your study pass') + ' · ' + selected.price }}
          </button>
          <button v-else-if="standalone && hostedAvailable && !signedIn" class="pay" @click="signIn">Sign in with Google to continue</button>
          <p class="closed" v-else>{{ loading ? "Checking your access…" : "Purchases are currently unavailable." }}</p>
          <p v-if="access?.sandbox" class="test">Test only · No real payment</p>
          <p class="terms center">One payment · No automatic renewal<br />Activates on this account after payment verification.</p>
          <p role="alert" v-if="warning">{{ warning }}</p>
          <button v-if="!standalone" class="back" @click="dismiss">Keep studying for free</button>
          <a v-else class="back" :href="url('/')">Keep studying for free</a>
        </template>
      </div>
    </div>
  </component>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import type { PolarEmbedCheckout } from "@polar-sh/checkout/embed";
import { currentUser, hostedAvailable, tutorRequest, type Access } from "../lib/client/tutor";
import { signIn } from "../lib/client/cloud";
import { APP_CONFIG } from "../lib/config";
import { isAiTutorVisible } from "../lib/client/ai-preview";
import { url } from "../lib/paths";
import { previewPrices, regularPrices } from "../lib/tutor-prices";

const props = defineProps<{ access?: Access | null; standalone?: boolean }>();
const emit = defineEmits<{ activated: [status: Access]; rewarded: [status: Access] }>();
const pageAllowed = ref(!props.standalone || APP_CONFIG.aiTutorEnabled);
const titleId = props.standalone ? "study-pass" : "pass-title";
// Only the offline preview is built against the non-routable worker.invalid endpoint.
const localPreview = import.meta.env.PUBLIC_TUTOR_API === "https://worker.invalid";
const prices = localPreview ? previewPrices : regularPrices;
const euros = (cents: number) => "€" + (cents / 100).toFixed(2);
const sixMonths = prices.month * 6;
const savings = Math.round(100 * (sixMonths - prices.semester) / sixMonths);
const options = [
  { id: "month", price: euros(prices.month), title: "1 month", detail: "Exam prep" },
  { id: "semester", price: euros(prices.semester), title: "6 months", detail: "About €5 per month" },
] as const;
const box = ref<HTMLDialogElement>();
const plan = ref("month");
const selected = computed(() => options.find(o => o.id === plan.value)!);
const warning = ref("");
const busy = ref(false);
const pending = ref(false);
const delayed = ref(false);
const loading = ref(false);
const signedIn = ref(false);
const details = ref<Access | null>(null);
const access = computed(() => props.standalone ? details.value : props.access);
const exhausted = computed(() => !!access.value && !access.value.until && access.value.trialUsed >= access.value.trialLimit);
const nativeShare = ref(false);
const showLink = ref(false);
const copied = ref(false);
const checking = ref(false);
const feedback = ref("");
const inviteUrl = computed(() => access.value?.inviteCode
  ? new URL(url("/") + "#invite=" + access.value.inviteCode, window.location.origin).href : "");
function selectLink(e: Event) { (e.target as HTMLInputElement).select(); }
async function copy() {
  showLink.value = true;
  try {
    await navigator.clipboard.writeText(inviteUrl.value);
    copied.value = true;
    feedback.value = "Send the link to someone new to Parabol.";
  } catch {
    feedback.value = "Select and copy the link above.";
  }
}
async function share() {
  showLink.value = true;
  try {
    await navigator.share({title:"Parabol · IN2064", text:"Try these IN2064 practice questions and the AI tutor.", url:inviteUrl.value});
  } catch (err) {
    if ((err as Error).name !== "AbortError") feedback.value = "Copy the invite link instead.";
  }
}
async function refresh() {
  if (!showLink.value || busy.value || checking.value || (!props.standalone && !box.value?.open)) return;
  const { signal } = session;
  checking.value = true;
  try {
    const status = await tutorRequest("access", {}, signal);
    if (signal.aborted || busy.value) return;
    if (status.trialLimit === 5 || status.until) {
      details.value = status;
      if (status.until) emit("activated", status);
      else emit("rewarded", status);
      reset();
    } else {
      feedback.value = "Waiting for a new user to confirm your invite.";
    }
  } catch (err) {
    if (!signal.aborted) feedback.value = (err as Error).message;
  } finally {
    if (!signal.aborted) checking.value = false;
  }
}
let session = new AbortController();
let overlay: PolarEmbedCheckout | undefined;
let timer: number | undefined;
function open() {
  if (!props.standalone && !box.value?.open && !overlay) box.value?.showModal();
}
function reset() {
  session.abort();
  session = new AbortController();
  window.clearTimeout(timer);
  overlay?.close();
  overlay = undefined;
  busy.value = pending.value = delayed.value = loading.value = false;
  showLink.value = copied.value = checking.value = false;
  feedback.value = "";
  warning.value = "";
  if (!props.standalone) box.value?.close();
}
function dismiss() {
  if (!pending.value) reset();
  else if (!props.standalone) box.value?.close();
}
defineExpose({ open, reset });

async function loadPage() {
  reset();
  details.value = null;
  signedIn.value = !!currentUser();
  if (!signedIn.value || !hostedAvailable) return;
  const { signal } = session;
  loading.value = true;
  try {
    const result = await tutorRequest("access", {}, signal);
    if (!signal.aborted) details.value = result;
  } catch (err) {
    if (!signal.aborted) warning.value = (err as Error).message;
  } finally {
    if (!signal.aborted) loading.value = false;
  }
}
onMounted(() => {
  nativeShare.value = typeof navigator.share === "function";
  window.addEventListener("focus", refresh);
  if (props.standalone) {
    pageAllowed.value = isAiTutorVisible();
    if (!pageAllowed.value) return;
    window.addEventListener("parabol-auth-change", loadPage);
    void loadPage();
  }
});
onUnmounted(() => {
  window.removeEventListener("focus", refresh);
  window.removeEventListener("parabol-auth-change", loadPage);
  reset();
});

// The iframe only triggers a refresh. Only the server's current order state unlocks a pass.
async function verify(signal: AbortSignal, attempt = 0) {
  if (signal.aborted) return;
  if (attempt === 0) {
    overlay?.close();
    overlay = undefined;
    pending.value = true;
    open();
  }
  try {
    const data = await tutorRequest("access", {}, signal);
    if (signal.aborted) return;
    if (data.until > 0) {
      details.value = data;
      emit("activated", data);
      reset();
      return;
    }
  } catch {
    // A slow or temporarily unavailable order service does not authorize a second sale.
  }
  if (signal.aborted) return;
  const wait = [1500, 3000, 7000, 12000, 20000, 30000, 60000][attempt];
  if (wait) timer = window.setTimeout(() => verify(signal, attempt + 1), wait);
  else delayed.value = true;
}

async function buy() {
  if (busy.value || pending.value || !access.value?.billing) return;
  const { signal } = session;
  busy.value = true;
  warning.value = "";
  try {
    const data = await tutorRequest("checkout", { plan: plan.value }, signal);
    if (signal.aborted) return;
    if (data.until || (data.processing && access.value?.demo)) return void verify(signal);
    const expected = access.value?.sandbox ? "https://sandbox.polar.sh" : "https://polar.sh";
    if (!data.url || new URL(data.url).origin !== expected) throw Error("Checkout unavailable. Please try again later.");
    const { PolarEmbedCheckout } = await import("@polar-sh/checkout/embed");
    if (signal.aborted) return;
    if (!props.standalone) box.value?.close();
    const checkout = await PolarEmbedCheckout.create(data.url, { theme: "light" });
    if (signal.aborted) { checkout.close(); return; }
    overlay = checkout;
    let submitted = false;
    checkout.addEventListener("confirmed", () => { submitted = true; });
    checkout.addEventListener("success", event => {
      event.preventDefault();
      void verify(signal);
    });
    checkout.addEventListener("close", event => {
      event.preventDefault();
      if (submitted) return void verify(signal);
      reset();
      open();
    });
  } catch (err) {
    if (!signal.aborted) {
      warning.value = (err as Error).message;
      busy.value = false;
      open();
    }
  }
}
</script>
<style scoped>
.offer{--blue:#175996;--gray:#505f70;box-sizing:border-box;width:min(875px,95vw);max-height:93dvh;overflow:auto;padding:clamp(18px,3vw,36px);border:1px solid #dbe1e7;border-radius:20px;background:#fdfcf9;color:#172534;box-shadow:0 20px 70px #12244533;margin:auto;font:400 15px/1.5 var(--font-sans,system-ui);text-align:left}
.offer.page{max-height:none;margin:clamp(16px,5vw,70px) auto;width:min(950px,100%);box-shadow:0 10px 35px #1224450b}
.offer.private-gate .private-body{max-width:560px;display:grid;gap:12px}
.offer.private-gate .pay{width:fit-content;padding:12px 22px}
.offer::backdrop{background:#11223866;backdrop-filter:blur(3px)}
.share-box{font-size:15px;padding:14px;border-radius:12px;background:#e9f4ed;color:#155438}
.share-box p,.share-box small{font-size:13px;margin:5px 0 9px;color:#275541}
.share-actions{display:flex;gap:7px;flex-wrap:wrap}
.share-actions button{padding:6px 10px;background:#fff;color:#185639;border-radius:8px;border:1px solid #a5ccb6;font-size:13px;font-weight:600}
.share-actions button:first-child{background:#1a6747;color:white;border-color:#1a6747}
input.invite-url{box-sizing:border-box;width:100%;height:32px;font:12px var(--font-mono);color:#185639;border-radius:6px;padding:4px;margin-top:8px;border:1px solid #a5ccb6}
.top,label{display:flex;align-items:center;gap:10px}
.top{justify-content:space-between;font:600 12px var(--font-mono);color:var(--blue);letter-spacing:1.1px;text-transform:uppercase;margin-bottom:18px}
button{font:inherit;color:inherit;cursor:pointer;border:none;background:none}
.top button{font:400 24px system-ui;width:36px;height:36px}
.spread{display:grid;grid-template-columns:1fr minmax(310px,.92fr);gap:clamp(28px,4vw,54px);align-items:start}
.headline,h2{font:500 clamp(32px,3.4vw,44px)/1.05 var(--font-serif);letter-spacing:-.03em;color:#152638;margin:0 0 15px;text-wrap:balance}
p,small,.back{font-size:14px;line-height:1.5;color:var(--gray);margin:0 0 12px}
.example{background:#eef4fa;border-radius:12px;padding:16px;margin:18px 0}
.example span{display:block;font:600 11px var(--font-mono);text-transform:uppercase;color:var(--blue);letter-spacing:.5px;margin-bottom:8px}
.example p{margin:6px 0 0}.example em{font:italic 18px var(--font-serif);color:#113f74}
ul{font-size:14px;list-style:none;padding:0;margin:16px 0}li{position:relative;padding:0 0 6px 21px}li::before{content:"✓";color:var(--blue);font-weight:bold;position:absolute;left:0}
fieldset{padding:0;border:0;margin:16px 0;min-width:0}
legend{font-size:14px;font-weight:600}
label{margin:9px 0 0;padding:14px 12px;background:white;border-radius:12px;border:1px solid #ccd4dd;cursor:pointer;font-size:15px}
label.picked{border-color:#2364a1;box-shadow:inset 0 0 0 1px #2364a1;background:#f5faff}
small{display:block;font-size:12px;margin:1px 0}b{margin-left:auto;font-size:18px;font-variant-numeric:tabular-nums}input{accent-color:var(--blue);width:16px;height:16px}
.period{min-width:0}
.saving{font-weight:650;color:#b52230;line-height:1.35}
label input,label b{flex-shrink:0}
label b{text-align:right;white-space:nowrap}
label b s{display:block;font-size:12px;font-weight:450;color:var(--gray);line-height:1.1}
.pay,.back{display:block;text-align:center;width:100%;padding:12px 8px;box-sizing:border-box;text-decoration:none}
.pay{background:var(--blue);border-radius:10px;color:white;font-weight:600}
.pay:hover{background:#104579}.pay:disabled{opacity:.65}.back{margin:0;padding:5px}.back:hover{text-decoration:underline}
.terms,.closed,.test{font-size:13px;margin:12px 0}.center,.test{text-align:center}
.test,p[role=alert]{color:#97421d}
@media(max-width:720px){
  .spread{grid-template-columns:1fr;gap:12px}
  .top{margin-bottom:10px}.headline{font-size:30px;margin-bottom:8px}
  dialog .pitch ul,dialog .pitch small,dialog .example,dialog .sub{display:none}
  fieldset{margin:10px 0}label{padding:10px}
}
</style>
