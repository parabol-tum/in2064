// Dual-Track (A + B) GDPR & German § 25 TDDDG compliant analytics controller.
// Track A (Cloudflare Web Analytics): cookieless, injected at build time in BaseLayout.astro
//   when `APP_CONFIG.analytics.cloudflareToken` is set.
// Track B (Google Analytics 4): strictly opt-in; zero requests to googletagmanager.com and
//   zero cookies until the user explicitly clicks Accept.

import { APP_CONFIG } from "../config";

export type ConsentState = "granted" | "denied" | "unset";

type GtagCommand = "js" | "config" | "event" | "consent" | "set";
type GtagFn = (command: GtagCommand, ...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

const CONSENT_STORAGE_KEY = "parabol_ga4_consent_v1";

let initialized = false;
let ga4Booted = false;
let lastTriggerEl: HTMLElement | null = null;

function getGoogleTagId(): string {
  // A direct GA4 override replaces GTM to avoid duplicate page views.
  return APP_CONFIG.analytics.ga4MeasurementId || APP_CONFIG.analytics.gtmContainerId;
}

function hasCloudflare(): boolean {
  return APP_CONFIG.analytics.cloudflareToken.trim().length > 0;
}

export function getConsent(): ConsentState {
  if (typeof window === "undefined") return "unset";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "granted" || val === "denied") return val;
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
  return "unset";
}

function clearGaCookies(): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const raw = document.cookie;
  if (!raw) return;

  const cookieNames = raw
    .split(";")
    .map((part) => part.split("=")[0]?.trim() ?? "")
    .filter((name) => name === "_ga" || name.startsWith("_ga_") || name === "_gid" || name.startsWith("_gat"));

  if (cookieNames.length === 0) return;

  const host = window.location.hostname;
  const hostParts = host.split(".");
  const domains: (string | null)[] = [null, host, `.${host}`];
  if (hostParts.length >= 2) {
    const rootDomain = hostParts.slice(-2).join(".");
    domains.push(rootDomain, `.${rootDomain}`);
  }

  const paths = ["/", window.location.pathname];
  const expiry = "Thu, 01 Jan 1970 00:00:00 GMT";

  for (const name of cookieNames) {
    for (const path of paths) {
      for (const domain of domains) {
        const domainAttr = domain ? `; domain=${domain}` : "";
        document.cookie = `${name}=; expires=${expiry}; path=${path}${domainAttr}; SameSite=Lax`;
      }
    }
  }
}

function ensureGtagShim(): void {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    const gtagShim = function gtagShim() {
      // gtag.js requires the native Arguments object to be pushed to dataLayer.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
    window.gtag = gtagShim as unknown as GtagFn;
  }
}

function loadGa4(tagId: string): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  ensureGtagShim();

  if (!ga4Booted) {
    ga4Booted = true;
    window.gtag!("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag!("consent", "update", {
      analytics_storage: "granted",
    });
    const isContainer = tagId.startsWith("GTM-");
    if (isContainer) {
      window.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
    } else {
      window.gtag!("js", new Date());
      window.gtag!("config", tagId, {
        anonymize_ip: true,
        page_path: window.location.pathname,
      });
    }

    if (!document.querySelector('script[data-parabol-ga4="1"]')) {
      const script = document.createElement("script");
      script.async = true;
      const path = isContainer ? "gtm.js" : "gtag/js";
      script.src = `https://www.googletagmanager.com/${path}?id=${encodeURIComponent(tagId)}`;
      script.dataset.parabolGa4 = "1";
      document.head.appendChild(script);
    }
  } else {
    window.gtag!("consent", "update", {
      analytics_storage: "granted",
    });
  }
}

function revokeGa4(): void {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }
  clearGaCookies();
}

function syncConsentUi(): void {
  if (typeof document === "undefined") return;
  const ga4Id = getGoogleTagId();
  const cfActive = hasCloudflare();
  const consent = getConsent();

  const banner = document.getElementById("consent-banner");
  if (banner) {
    banner.hidden = !ga4Id || consent !== "unset";
  }

  const cfStatus = document.querySelector<HTMLElement>("[data-privacy-cf-status]");
  if (cfStatus) {
    cfStatus.textContent = cfActive ? "Active" : "Not configured";
    cfStatus.dataset.state = cfActive ? "active" : "inactive";
  }

  const gaStatus = document.querySelector<HTMLElement>("[data-privacy-ga-status]");
  if (gaStatus) {
    if (!ga4Id) {
      gaStatus.textContent = "Not configured";
      gaStatus.dataset.state = "inactive";
    } else if (consent === "granted") {
      gaStatus.textContent = "Accepted";
      gaStatus.dataset.state = "active";
    } else if (consent === "denied") {
      gaStatus.textContent = "Rejected";
      gaStatus.dataset.state = "denied";
    } else {
      gaStatus.textContent = "Not decided";
      gaStatus.dataset.state = "inactive";
    }
  }

  const gaControls = document.querySelector<HTMLElement>("[data-privacy-ga-controls]");
  if (gaControls) {
    gaControls.hidden = !ga4Id;
    const acceptBtn = gaControls.querySelector<HTMLButtonElement>("[data-consent-accept]");
    const rejectBtn = gaControls.querySelector<HTMLButtonElement>("[data-consent-reject]");
    if (acceptBtn) {
      const isGranted = consent === "granted";
      acceptBtn.setAttribute("aria-pressed", String(isGranted));
      acceptBtn.classList.toggle("is-selected", isGranted);
    }
    if (rejectBtn) {
      const isDenied = consent === "denied";
      rejectBtn.setAttribute("aria-pressed", String(isDenied));
      rejectBtn.classList.toggle("is-selected", isDenied);
    }
  }
}

function openPrivacyModal(trigger?: HTMLElement | null): void {
  if (typeof document === "undefined") return;
  const modal = document.getElementById("privacy-modal");
  if (!modal) return;
  lastTriggerEl = trigger ?? null;
  syncConsentUi();
  modal.hidden = false;
  const closeBtn = modal.querySelector<HTMLElement>("[data-privacy-close]");
  closeBtn?.focus();
}

function closePrivacyModal(): void {
  if (typeof document === "undefined") return;
  const modal = document.getElementById("privacy-modal");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  lastTriggerEl?.focus();
  lastTriggerEl = null;
}

export function setConsent(state: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }

  const ga4Id = getGoogleTagId();
  if (state === "granted") {
    if (ga4Id) {
      loadGa4(ga4Id);
    }
  } else {
    revokeGa4();
  }

  syncConsentUi();
}

export function initAnalytics(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (initialized) {
    syncConsentUi();
    return;
  }
  initialized = true;

  const ga4Id = getGoogleTagId();
  const consent = getConsent();

  if (ga4Id) {
    if (consent === "granted") {
      loadGa4(ga4Id);
    } else if (consent === "denied") {
      clearGaCookies();
    }
  }

  syncConsentUi();

  document.addEventListener("click", (ev) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;

    if (target.closest("[data-consent-accept]")) {
      setConsent("granted");
      return;
    }

    if (target.closest("[data-consent-reject]")) {
      setConsent("denied");
      return;
    }

    const trigger = target.closest<HTMLElement>("[data-privacy-trigger]");
    if (trigger) {
      openPrivacyModal(trigger);
      return;
    }

    if (target.closest("[data-privacy-close]")) {
      closePrivacyModal();
      return;
    }

    const modal = document.getElementById("privacy-modal");
    if (modal && !modal.hidden && target === modal) {
      closePrivacyModal();
    }
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      closePrivacyModal();
    }
  });
}

export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;
  if (!getGoogleTagId()) return;
  if (getConsent() !== "granted") return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", name, params ?? {});
}
