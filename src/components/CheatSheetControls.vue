<template>
  <div class="cs-builder surface-card no-print">
    <div class="csb-row">
      <div class="seg-group" role="group" aria-label="Filter A4 cards">
        <button v-for="filter in filters" :key="filter.id" type="button" class="seg-btn"
          :class="{ active: mode === filter.id }" :aria-pressed="mode === filter.id" @click="mode = filter.id">
          {{ filter.label }}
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
          <span>Compact 3-Col A4</span>
        </label>
        <button type="button" class="btn btn-primary csb-sm" @click="printSheet">
          Print 2-Side A4 PDF
        </button>
      </div>
    </div>

    <div class="csb-hint">
      <span>Showing <strong>{{ visibleCount }}</strong> of {{ totalCount }} cards.</span>
      <span class="a4-budget" :class="{ over: estSides > 2 }">
        Est. <strong>{{ estSides.toFixed(1) }} / 2.0 A4 sides</strong>
        {{ estSides > 2 ? "— pin or filter to fit 1 double-sided A4 sheet (≤ 42 cards)" : "— fits 1 double-sided A4 sheet" }}
      </span>
      <span v-if="mode === 'wrong' && wrongFormulaIds.size === 0" class="csb-empty-tip">
        Flag a problem in Practice or Mock Exam to see its linked cards.
      </span>
      <span v-else-if="mode === 'pinned' && pinnedIds.size === 0" class="csb-empty-tip">
        Choose All, then use <strong>Pin to A4</strong> to save a card.
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { loadStore, saveStore, getSavedIds, toggleSavedId, setSaved } from "../lib/sm2";
import { trackEvent } from "../lib/client/analytics";

export interface FormulaMeta {
  id: string;
  linkedQuestionIds: string[];
}

const props = defineProps<{
  formulas: FormulaMeta[];
}>();

const mode = ref<"all" | "F" | "M" | "S" | "wrong" | "pinned">("all");
const compactPrint = ref(true);
const pinnedIds = ref<Set<string>>(new Set());
const wrongQIds = ref<Set<string>>(new Set());

const totalCount = computed(() => props.formulas.length);
// ~21 ultra-compact 3-col cards fit per A4 side (42 per double-sided sheet).
const estSides = computed(() => (visibleCount.value === 0 ? 0 : Math.max(0.1, visibleCount.value / 21)));
const wrongFormulaIds = computed(() => {
  const out = new Set<string>();
  for (const f of props.formulas) {
    if (f.linkedQuestionIds.some((qid) => wrongQIds.value.has(qid))) {
      out.add(f.id);
    }
  }
  return out;
});

const filters = computed(() => [
  { id: "all", label: "All" },
  { id: "F", label: "Course Formulas" },
  { id: "M", label: "Math Theorems (M)" },
  { id: "S", label: "Proof Moves (S)" },
  { id: "wrong", label: `Wrong-Book Linked (${wrongFormulaIds.value.size})` },
  { id: "pinned", label: `My Saved A4 Toolkit (${pinnedIds.value.size})` },
] as const);

const visibleIds = computed(() => {
  const out = new Set<string>();
  for (const f of props.formulas) {
    if (mode.value === "all") out.add(f.id);
    else if (mode.value === f.id[0]) out.add(f.id);
    else if (mode.value === "wrong" && wrongFormulaIds.value.has(f.id)) out.add(f.id);
    else if (mode.value === "pinned" && pinnedIds.value.has(f.id)) out.add(f.id);
  }
  return out;
});

const visibleCount = computed(() => visibleIds.value.size);

function pinWrongBookFormulas() {
  const store = loadStore();
  for (const id of wrongFormulaIds.value) setSaved(store, id, true);
  saveStore(store);
  mode.value = "pinned";
}

function clearPinned() {
  const store = loadStore();
  for (const id of getSavedIds(store)) setSaved(store, id, false);
  saveStore(store);
  if (mode.value === "pinned") mode.value = "all";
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
  const cards = document.querySelectorAll<HTMLElement>("[data-fid]");
  cards.forEach((card) => {
    const fid = card.dataset.fid || "";
    const show = visibleIds.value.has(fid);
    card.hidden = !show;
    const isPinned = pinnedIds.value.has(fid);
    card.classList.toggle("pinned", isPinned);
    const btn = card.querySelector<HTMLButtonElement>("[data-pin-btn]");
    if (btn) {
      btn.textContent = isPinned ? "★ Saved" : "+ Pin to A4";
      btn.setAttribute("aria-pressed", String(isPinned));
      btn.classList.toggle("active", isPinned);
    }
  });

  // Hide module headings if all cards inside are hidden
  document.querySelectorAll<HTMLElement>(".cs-mod-sec").forEach((sec) => {
    const anyVisible = Array.from(sec.querySelectorAll<HTMLElement>("[data-fid]")).some(
      (c) => !c.hidden
    );
    sec.hidden = !anyVisible;
    const link = document.querySelector<HTMLAnchorElement>(`.cs-jump a[href="#${sec.id}"]`);
    if (link) link.hidden = !anyVisible;
  });
}

function syncStore() {
  const store = loadStore();
  pinnedIds.value = getSavedIds(store);
  wrongQIds.value = new Set(Object.keys(store.wrongBook).filter((k) => !!store.wrongBook[k]));
  applyDomState();
}

function onDocClick(e: Event) {
  const btn = (e.target as HTMLElement)?.closest<HTMLButtonElement>("[data-pin-btn]");
  if (!btn) return;
  const fid = btn.dataset.pinBtn;
  if (fid) toggleSavedId(fid);
}

watch([mode, compactPrint], () => applyDomState());

onMounted(() => {
  syncStore();
  window.addEventListener("ml-study-updated", syncStore);
  document.addEventListener("click", onDocClick);
});

onUnmounted(() => {
  window.removeEventListener("ml-study-updated", syncStore);
  document.removeEventListener("click", onDocClick);
});
</script>

<style scoped>
.cs-builder .seg-group { flex-wrap: wrap; border-radius: 16px; }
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
.a4-budget {
  padding: 0.14rem 0.55rem;
  border-radius: 999px;
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
  font-weight: 500;
}
.a4-budget.over {
  background: var(--accent-amber-soft);
  color: var(--accent-amber);
}
</style>
