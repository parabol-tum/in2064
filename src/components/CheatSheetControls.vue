<template>
  <div class="cs-builder surface-card no-print">
    <div class="csb-row">
      <div class="seg-group" role="group" aria-label="Filter formulas">
        <button type="button" class="seg-btn" :class="{ active: mode === 'all' }" @click="mode = 'all'">
          All ({{ totalCount }})
        </button>
        <button type="button" class="seg-btn" :class="{ active: mode === 'essential' }" @click="mode = 'essential'">
          Essential Only ({{ essentialCount }})
        </button>
        <button type="button" class="seg-btn" :class="{ active: mode === 'wrong' }" @click="mode = 'wrong'">
          Wrong-Book Linked ({{ wrongFormulaIds.size }})
        </button>
        <button type="button" class="seg-btn" :class="{ active: mode === 'pinned' }" @click="mode = 'pinned'">
          My A4 Sheet ({{ pinnedIds.size }})
        </button>
      </div>

      <div class="csb-actions">
        <button
          v-if="wrongFormulaIds.size > 0"
          type="button"
          class="btn csb-sm"
          @click="pinWrongBookFormulas"
        >
          Auto-Pin Wrong Book
        </button>
        <button
          v-if="pinnedIds.size > 0"
          type="button"
          class="btn btn-ghost csb-sm"
          @click="clearPinned"
        >
          Clear Pins
        </button>
        <label class="compact-toggle">
          <input v-model="compactPrint" type="checkbox" />
          <span>Compact A4 Grid</span>
        </label>
        <button type="button" class="btn btn-primary csb-sm" @click="printSheet">
          Print / Save A4 PDF
        </button>
      </div>
    </div>

    <div class="csb-hint">
      <span>Showing <strong>{{ visibleCount }}</strong> of {{ totalCount }} formulas.</span>
      <span v-if="mode === 'wrong' && wrongFormulaIds.size === 0" class="csb-empty-tip">
        Flag any missed problem in Practice or Mock Exam to auto-build your Weak-Formula A4 sheet!
      </span>
      <span v-else-if="mode === 'pinned' && pinnedIds.size === 0" class="csb-empty-tip">
        Click <strong>Pin to A4</strong> on any formula card below to assemble your custom exam crib sheet.
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { loadStore } from "../lib/sm2";
import { trackEvent } from "../lib/client/analytics";

export interface FormulaMeta {
  id: string;
  essential: boolean;
  linkedQuestionIds: string[];
}

const props = defineProps<{
  formulas: FormulaMeta[];
}>();

const PIN_KEY = "parabol-in2064-a4-pins-v1";

const mode = ref<"all" | "essential" | "wrong" | "pinned">("all");
const compactPrint = ref(false);
const pinnedIds = ref<Set<string>>(new Set());
const wrongQIds = ref<Set<string>>(new Set());

const totalCount = computed(() => props.formulas.length);
const essentialCount = computed(() => props.formulas.filter((f) => f.essential).length);

const wrongFormulaIds = computed(() => {
  const out = new Set<string>();
  for (const f of props.formulas) {
    if (f.linkedQuestionIds.some((qid) => wrongQIds.value.has(qid))) {
      out.add(f.id);
    }
  }
  return out;
});

const visibleIds = computed(() => {
  const out = new Set<string>();
  for (const f of props.formulas) {
    if (mode.value === "all") out.add(f.id);
    else if (mode.value === "essential" && f.essential) out.add(f.id);
    else if (mode.value === "wrong" && wrongFormulaIds.value.has(f.id)) out.add(f.id);
    else if (mode.value === "pinned" && pinnedIds.value.has(f.id)) out.add(f.id);
  }
  return out;
});

const visibleCount = computed(() => visibleIds.value.size);

function persistPins() {
  try {
    window.localStorage.setItem(PIN_KEY, JSON.stringify([...pinnedIds.value]));
  } catch {
    // ignore
  }
}

function togglePin(fid: string) {
  const next = new Set(pinnedIds.value);
  if (next.has(fid)) next.delete(fid);
  else next.add(fid);
  pinnedIds.value = next;
  persistPins();
  applyDomState();
}

function pinWrongBookFormulas() {
  const next = new Set(pinnedIds.value);
  for (const fid of wrongFormulaIds.value) next.add(fid);
  pinnedIds.value = next;
  persistPins();
  mode.value = "pinned";
  applyDomState();
}

function clearPinned() {
  pinnedIds.value = new Set();
  persistPins();
  if (mode.value === "pinned") mode.value = "all";
  applyDomState();
}

function printSheet() {
  trackEvent("cheatsheet_print", {
    mode: mode.value,
    visible_count: visibleCount.value,
    compact_a4: compactPrint.value,
  });
  window.print();
}

function applyDomState() {
  const main = document.querySelector<HTMLElement>(".cs-main");
  if (main) {
    main.classList.toggle("compact-a4", compactPrint.value);
  }
  const cards = document.querySelectorAll<HTMLElement>(".cs-card[data-fid]");
  cards.forEach((card) => {
    const fid = card.dataset.fid || "";
    const show = visibleIds.value.has(fid);
    card.hidden = !show;
    const isPinned = pinnedIds.value.has(fid);
    card.classList.toggle("pinned", isPinned);
    const btn = card.querySelector<HTMLButtonElement>("[data-pin-btn]");
    if (btn) {
      btn.textContent = isPinned ? "★ Pinned" : "+ Pin to A4";
      btn.classList.toggle("active", isPinned);
    }
  });

  // Hide module headings if all cards inside are hidden
  document.querySelectorAll<HTMLElement>(".cs-mod-sec").forEach((sec) => {
    const anyVisible = Array.from(sec.querySelectorAll<HTMLElement>(".cs-card[data-fid]")).some(
      (c) => !c.hidden
    );
    sec.hidden = !anyVisible;
  });
}

function syncWrongBook() {
  const store = loadStore();
  wrongQIds.value = new Set(Object.keys(store.wrongBook).filter((k) => !!store.wrongBook[k]));
  applyDomState();
}

function onDocClick(e: Event) {
  const btn = (e.target as HTMLElement)?.closest<HTMLButtonElement>("[data-pin-btn]");
  if (!btn) return;
  const fid = btn.dataset.pinBtn;
  if (fid) togglePin(fid);
}

watch([mode, compactPrint], () => applyDomState());

onMounted(() => {
  try {
    const saved = window.localStorage.getItem(PIN_KEY);
    if (saved) pinnedIds.value = new Set(JSON.parse(saved));
  } catch {
    // ignore
  }
  syncWrongBook();
  window.addEventListener("ml-study-updated", syncWrongBook);
  document.addEventListener("click", onDocClick);
});

onUnmounted(() => {
  window.removeEventListener("ml-study-updated", syncWrongBook);
  document.removeEventListener("click", onDocClick);
});
</script>

<style scoped>
.cs-builder {
  margin-top: 1.35rem;
  padding: 0.9rem 1.05rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.csb-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.csb-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.csb-sm {
  padding: 0.36rem 0.78rem;
  font-size: 0.79rem;
}
.compact-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.79rem;
  font-weight: 500;
  color: var(--ink-secondary);
  cursor: pointer;
}
.compact-toggle input {
  accent-color: var(--tum-blue);
}
.csb-hint {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
  font-size: 0.78rem;
  color: var(--ink-muted);
}
.csb-empty-tip {
  color: var(--tum-blue-dark);
}
</style>
