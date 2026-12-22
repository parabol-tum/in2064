const STORAGE_KEY = "parabol:zh-bilingual";

const dict: Record<string, string> = Object.create(null);
const loadedBundles = new Set<string>();
const inflight = new Map<string, Promise<void>>();

let observer: MutationObserver | null = null;
let rafId: number | null = null;

function isEnabled(): boolean {
  return document.documentElement.dataset.zh === "1";
}

function getBundles(): string[] {
  const raw = document.body.dataset.zhBundles ?? "common";
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function getBaseUrl(): string {
  const base = document.body.dataset.zhBase ?? "/i18n/";
  return base.endsWith("/") ? base : `${base}/`;
}

async function fetchBundle(name: string): Promise<void> {
  if (loadedBundles.has(name)) return;
  const existing = inflight.get(name);
  if (existing) return existing;

  const url = `${getBaseUrl()}zh-${name}.json`;
  const promise = fetch(url)
    .then(async (res) => {
      if (!res.ok) return;
      const data = (await res.json()) as Record<string, string>;
      for (const [k, v] of Object.entries(data)) {
        if (typeof v === "string" && v) dict[k] = v;
      }
      loadedBundles.add(name);
    })
    .catch(() => {
      // Fail quietly if offline or bundle missing
    })
    .finally(() => {
      inflight.delete(name);
    });

  inflight.set(name, promise);
  return promise;
}

function applyTranslations(root: ParentNode = document.body): void {
  if (!isEnabled()) return;
  const nodes = root.querySelectorAll<HTMLElement>("[data-zh]");
  nodes.forEach((el) => {
    const key = el.dataset.zh;
    if (!key || el.dataset.zhApplied === key) return;
    // Remove stale translation if Vue reused the element with a new data-zh key
    for (const child of Array.from(el.children)) {
      if (child.classList.contains("zh-imm")) child.remove();
    }
    const html = dict[key];
    if (!html) {
      delete el.dataset.zhApplied;
      return;
    }
    el.dataset.zhApplied = key;
    const span = document.createElement("span");
    span.className = "zh-imm";
    span.setAttribute("lang", "zh-CN");
    span.innerHTML = html;
    el.appendChild(span);
  });
}

function scheduleApply(): void {
  if (!isEnabled() || rafId !== null) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = null;
    applyTranslations();
  });
}

function startObserver(): void {
  if (observer) return;
  observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "attributes" || m.addedNodes.length > 0) {
        scheduleApply();
        break;
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-zh"],
  });
}

function stopObserver(): void {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function syncButton(btn: HTMLButtonElement | null, loading = false): void {
  if (!btn) return;
  const on = isEnabled();
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  btn.classList.toggle("active", on);
  btn.classList.toggle("loading", loading);
  const lbl = btn.querySelector<HTMLElement>(".zh-lbl");
  if (lbl) {
    lbl.textContent = loading ? "加载中" : on ? "双语" : "中文";
  }
}

async function enableBilingual(btn: HTMLButtonElement | null): Promise<void> {
  document.documentElement.dataset.zh = "1";
  try {
    window.localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // ignore storage restrictions
  }
  const bundles = getBundles();
  const needsFetch = bundles.some((b) => !loadedBundles.has(b));
  syncButton(btn, needsFetch);
  if (needsFetch) {
    await Promise.all(bundles.map(fetchBundle));
  }
  if (!isEnabled()) return;
  syncButton(btn, false);
  applyTranslations();
  startObserver();
}

function disableBilingual(btn: HTMLButtonElement | null): void {
  delete document.documentElement.dataset.zh;
  try {
    window.localStorage.setItem(STORAGE_KEY, "0");
  } catch {
    // ignore
  }
  stopObserver();
  syncButton(btn, false);
}

export function initBilingual(): void {
  const btn = document.getElementById("zh-toggle-btn") as HTMLButtonElement | null;

  let saved = false;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    saved = false;
  }

  if (saved || isEnabled()) {
    void enableBilingual(btn);
  } else {
    syncButton(btn, false);
  }

  btn?.addEventListener("click", () => {
    if (isEnabled()) {
      disableBilingual(btn);
    } else {
      void enableBilingual(btn);
    }
  });
}
