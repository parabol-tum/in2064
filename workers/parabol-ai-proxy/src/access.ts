import { regularPrices, type TutorPrices } from "../../../src/lib/tutor-prices.ts";

export interface Billing {
  localPrices?: TutorPrices;
  SITE_ORIGIN: string;
  POLAR_TOKEN?: string;
  POLAR_ENV?: "sandbox" | "production";
  POLAR_MONTH_ID?: string;
  POLAR_SEMESTER_ID?: string;
}

export const studyDay = (now: number) => new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit",
}).format(now);

// Preserve UTC time and clamp Jan 31 -> Feb 28/29 instead of overflowing into March.
export function addMonths(start: number, months: number) {
  const d = new Date(start);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months, 1);
  const last = new Date(d);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  d.setUTCDate(Math.min(day, last.getUTCDate()));
  return d.valueOf();
}

export function billingReady(env: Billing) {
  return !!(env.POLAR_TOKEN && env.POLAR_MONTH_ID && env.POLAR_SEMESTER_ID &&
    env.POLAR_MONTH_ID !== env.POLAR_SEMESTER_ID &&
    (env.POLAR_ENV === "sandbox" || env.POLAR_ENV === "production"));
}

function plans(env: Billing) {
  // Only the loopback harness supplies a mock catalog. Clients cannot choose prices.
  const prices = env.POLAR_ENV === "sandbox" && env.SITE_ORIGIN === "http://127.0.0.1:4788"
    ? env.localPrices ?? regularPrices : regularPrices;
  return {
    month: { id: env.POLAR_MONTH_ID, price: prices.month, months: 1 },
    semester: { id: env.POLAR_SEMESTER_ID, price: prices.semester, months: 6 },
  };
}

async function polar<T>(env: Billing, path: string, body?: object): Promise<T> {
  const host = env.POLAR_ENV === "production" ? "api.polar.sh" : "sandbox-api.polar.sh";
  const response = await fetch(`https://${host}/v1/${path}`, {
    method: body ? "POST" : "GET", redirect: "error", signal: AbortSignal.timeout(9000),
    headers: { Authorization: `Bearer ${env.POLAR_TOKEN}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw Error("Billing service unavailable");
  return response.json<T>();
}

interface Order {
  status: string; paid: boolean; currency: string; total_amount: number;
  refunded_amount: number; created_at: string; product_id: string;
  customer: { external_id: string }; metadata: { tutor_account?: string };
}

// Read the current order state directly. No client-supplied receipt, webhook or local pass flag.
export async function activeUntil(env: Billing, account: string, now: number): Promise<number> {
  if (!billingReady(env)) return 0;
  const query = new URLSearchParams({ external_customer_id: account, sorting: "-created_at", limit: "100" });
  const { items } = await polar<{items: Order[]}>(env, "orders/?" + query);
  let expiry = 0;
  for (const o of items) {
    const plan = Object.values(plans(env)).find(p => p.id === o.product_id);
    if (!plan || o.customer?.external_id !== account || o.metadata?.tutor_account !== account ||
        o.status !== "paid" || !o.paid || o.currency !== "eur" ||
        o.total_amount !== plan.price || o.refunded_amount !== 0) continue;
    const start = Date.parse(o.created_at);
    if (start <= now) expiry = Math.max(expiry, addMonths(start, plan.months));
  }
  return expiry > now ? expiry : 0;
}

interface Checkout {
  url: string; currency: string; total_amount: number; tax_behavior: string;
  product_id: string; products: {id: string; is_recurring: boolean}[];
}

export async function checkout(env: Billing, account: string, key: "month" | "semester") {
  const plan = plans(env)[key];
  const result = await polar<Checkout>(env, "checkouts/", {
    products: [plan.id], external_customer_id: account, metadata: { tutor_account: account },
    embed_origin: env.SITE_ORIGIN,
    allow_discount_codes: false, allow_trial: false, currency: "eur",
  });
  const url = new URL(result.url);
  if (result.currency !== "eur" || result.total_amount !== plan.price ||
      result.tax_behavior !== "inclusive" || result.product_id !== plan.id ||
      result.products.length !== 1 || result.products[0].id !== plan.id ||
      result.products[0].is_recurring !== false ||
      url.origin !== (env.POLAR_ENV === "sandbox" ? "https://sandbox.polar.sh" : "https://polar.sh") ||
      url.username || url.password) {
    throw Error("Check the Polar product configuration");
  }
  return url.href;
}
