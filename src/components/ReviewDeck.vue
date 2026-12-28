<template>
  <div class="review-wrap">
    <!-- Summary Stats -->
    <div class="stats-grid">
      <div class="stat-box surface-card">
        <span class="s-lbl">Due Today</span>
        <strong class="s-val">{{ dueDeck.length }}</strong>
      </div>
      <div class="stat-box surface-card">
        <span class="s-lbl">Wrong Book</span>
        <strong class="s-val warn">{{ wrongDeck.length }}</strong>
      </div>
      <div class="stat-box surface-card">
        <span class="s-lbl">Reviewed</span>
        <strong class="s-val ok">{{ reviewedCount }} / {{ questions.length }}</strong>
      </div>
      <div class="stat-box surface-card">
        <span class="s-lbl">Personal Notes</span>
        <strong class="s-val">{{ notesDeck.length }}</strong>
      </div>
    </div>

    <!-- Mode Switcher & Portability -->
    <div class="deck-bar surface-card">
      <div class="seg-group">
        <button type="button" class="seg-btn" :class="{ active: deckMode === 'due' }" @click="setDeck('due')">
          Due Today ({{ dueDeck.length }})
        </button>
        <button type="button" class="seg-btn" :class="{ active: deckMode === 'wrong' }" @click="setDeck('wrong')">
          Wrong Book ({{ wrongDeck.length }})
        </button>
        <button type="button" class="seg-btn" :class="{ active: deckMode === 'all' }" @click="setDeck('all')">
          Full Deck ({{ questions.length }})
        </button>
        <button type="button" class="seg-btn" :class="{ active: deckMode === 'notes' }" @click="setDeck('notes')">
          My Notes ({{ notesDeck.length }})
        </button>
      </div>

      <div class="io-actions">
        <CloudStatus />
        <button type="button" class="btn" @click="downloadBackup">Export JSON</button>
        <label class="btn">
          Import JSON
          <input type="file" accept="application/json" hidden @change="onImportFile" />
        </label>
        <button type="button" class="btn btn-ghost reset-danger" @click="resetProgress">
          Reset progress
        </button>
      </div>
      <small>Google syncs devices on the same account. To transfer notes and progress, export JSON and import it on the other account. Newer note edits and deletions win.</small>
    </div>

    <!-- Flashcard Stage -->
    <div v-if="currentCard" class="flashcard surface-card">
      <div class="fc-meta">
        <span class="pill pill-blue">{{ currentCard.source }}</span>
        <span class="pill pill-neutral">{{ currentCard.topic }}</span>
        <button
          v-if="aiVisible"
          type="button"
          class="fc-ai-btn"
          @click="askAiAboutCard(currentCard)"
        >
          ✦ Ask AI
        </button>
        <span class="fc-counter">Card {{ idx + 1 }} / {{ activeDeck.length }}</span>
      </div>

      <h2 class="fc-title" v-html="currentCard.titleHtml"></h2>
      <div v-if="currentCard.figureId && figures[currentCard.figureId]" class="fc-fig" v-html="figures[currentCard.figureId]"></div>
      <div class="fc-prompt" v-html="currentCard.promptHtml"></div>

      <div v-if="flipped || deckMode === 'notes'" :key="currentCard.id" class="fc-note">
        <strong>Personal Cheat-Sheet Note</strong>
        <CloudStatus />
        <textarea rows="4" aria-label="Personal Cheat-Sheet Note" :value="store.notes[currentCard.id] ?? ''"
          placeholder="Write your own reminder…" @input="updateNote(currentCard.id, ($event.target as HTMLTextAreaElement).value)"></textarea>
        <div v-if="deckMode === 'notes'" class="rate-btns">
          <button type="button" class="btn" :disabled="idx === 0" @click="moveNote(-1)">← Previous note</button>
          <button type="button" class="btn" :disabled="idx + 1 >= notesDeck.length" @click="moveNote(1)">Next note →</button>
        </div>
      </div>

      <div v-if="!flipped" class="fc-reveal-row">
        <button type="button" class="btn btn-primary" @click="flipped = true">
          Show Step-by-Step Solution &amp; Traps
        </button>
      </div>

      <div v-else class="fc-back">
        <div class="fc-steps">
          <div v-for="(st, si) in currentCard.steps" :key="si" class="fc-step">
            <div class="fc-step-lbl">{{ st.label }}</div>
            <div v-if="st.figureId && figures[st.figureId]" class="fc-fig" v-html="figures[st.figureId]"></div>
            <div v-html="st.contentHtml"></div>
          </div>
        </div>

        <div class="fc-traps">
          <strong>Watch Out:</strong>
          <ul>
            <li v-for="(tr, ti) in currentCard.trapsHtml" :key="ti" v-html="tr"></li>
          </ul>
        </div>

        <div class="fc-rate-row">
          <span class="rate-lbl">How smoothly did you recall this?</span>
          <div class="rate-btns">
            <button type="button" class="btn r-again" @click="rateAndNext(1)">1 · Again (1d)</button>
            <button type="button" class="btn r-hard" @click="rateAndNext(2)">2 · Hard</button>
            <button type="button" class="btn r-good" @click="rateAndNext(3)">3 · Good</button>
            <button type="button" class="btn r-easy" @click="rateAndNext(4)">4 · Easy</button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-card surface-card">
      <h3>🎉 All caught up in this deck!</h3>
      <p>Switch to <strong>Full Deck</strong> to practice any problem, or jump back to any module on the Roadmap.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CloudStatus from "./CloudStatus.vue";
import { ref, computed, onMounted, onUnmounted } from "vue";
import type { RenderedFormula, RenderedQuestion } from "../lib/types";
import { APP_CONFIG } from "../lib/config";
import { isAiTutorVisible } from "../lib/client/ai-preview";
import {
  loadStore,
  saveStore,
  setNote,
  setReviewed,
  setWrong,
  resetStudyProgress,
  emptyStore,
  applySm2,
  exportBackupJson,
  importBackupJson,
  type Rating,
} from "../lib/sm2";

const props = defineProps<{
  questions: RenderedQuestion[];
  formulas?: Record<string, RenderedFormula>;
  figures: Record<string, string>;
}>();

const store = ref(emptyStore());
const aiVisible = ref(APP_CONFIG.aiTutorEnabled);

type Mode = "due" | "wrong" | "all" | "notes";
const deckMode = ref<Mode>("all");
const idx = ref(0);
const flipped = ref(false);

const syncLocalStore = () => {
  const id = currentCard.value?.id;
  store.value = loadStore();
  if (deckMode.value === "notes") {
    const position = notesDeck.value.findIndex(q => q.id === id);
    idx.value = position >= 0 ? position : Math.max(0, Math.min(idx.value, notesDeck.value.length - 1));
    if (position < 0) flipped.value = false;
  }
};

onMounted(() => {
  aiVisible.value = isAiTutorVisible();
  syncLocalStore();
  if (dueDeck.value.length > 0) deckMode.value = "due";
  window.addEventListener("ml-study-updated", syncLocalStore);
});

onUnmounted(() => {
  window.removeEventListener("ml-study-updated", syncLocalStore);
});

const dueDeck = computed(() => {
  const now = Date.now();
  return props.questions.filter((q) => {
    const s = store.value.srs[q.id];
    return !s || s.due <= now;
  });
});

const wrongDeck = computed(() =>
  props.questions.filter((q) => !!store.value.wrongBook[q.id])
);

const notesDeck = computed(() => props.questions.filter(q => store.value.notes[q.id]?.trim()));

const activeDeck = computed(() => {
  if (deckMode.value === "notes") return notesDeck.value;
  if (deckMode.value === "due") return dueDeck.value;
  if (deckMode.value === "wrong") return wrongDeck.value;
  return props.questions;
});

const currentCard = computed(() => activeDeck.value[idx.value] ?? null);
const reviewedCount = computed(
  () => props.questions.filter((q) => !!store.value.reviewed[q.id]).length
);
function updateNote(id: string, text: string) {
  const data = loadStore();
  setNote(data, id, text);
  saveStore(data);
}

function moveNote(delta: number) {
  idx.value += delta;
  flipped.value = false;
}

function setDeck(mode: Mode) {
  deckMode.value = mode;
  idx.value = 0;
  flipped.value = false;
}

function rateAndNext(rating: Rating) {
  const card = currentCard.value;
  if (!card) return;
  setReviewed(store.value, card.id, true);
  store.value.srs[card.id] = applySm2(store.value.srs[card.id], rating, store.value.reviewed[card.id]);
  if (rating === 1) setWrong(store.value, card.id, true);
  else if (rating >= 3) setWrong(store.value, card.id, false);
  saveStore(store.value);
  flipped.value = false;

  const remaining = activeDeck.value;
  if (remaining.length === 0) {
    idx.value = 0;
    return;
  }
  const stillAtCurrentSlot = remaining[idx.value]?.id === card.id;
  if (stillAtCurrentSlot) {
    idx.value = idx.value + 1 < remaining.length ? idx.value + 1 : 0;
  } else if (idx.value >= remaining.length) {
    idx.value = 0;
  }
}

function downloadBackup() {
  const blob = new Blob([exportBackupJson()], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `parabol-in2064-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function askAiAboutCard(card: RenderedQuestion) {
  const linkedFormulas = card.formulaRefs
    .map((fid) => props.formulas?.[fid])
    .filter((f): f is RenderedFormula => !!f)
    .map((f) => ({
      id: f.id,
      title: f.title,
      latex: f.latex,
      intuition: f.intuition,
      watchOut: f.watchOut,
      source: f.source,
    }));

  window.dispatchEvent(
    new CustomEvent("parabol-ask-question", {
      detail: {
        question: {
          ...card.raw,
          studentAttempt: flipped.value
            ? "Student is reviewing this flashcard with solution flipped open."
            : "Student is attempting active recall on this flashcard (solution not yet revealed).",
        },
        linkedFormulas,
      },
    })
  );
}

function resetProgress() {
  if (!window.confirm("Reset reviewed progress, Wrong Book, flashcard review schedules, and personal notes on this browser and any synced account? Export a JSON backup first if you want to keep a copy.")) {
    return;
  }
  store.value = resetStudyProgress(loadStore());
  saveStore(store.value);
  idx.value = 0;
  flipped.value = false;
}

async function onImportFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  (e.target as HTMLInputElement).value = "";
  try {
    store.value = importBackupJson(await file.text());
  } catch {
    alert("Import failed. Check the IN2064 JSON backup and available browser storage.");
    return;
  }
  idx.value = 0;
  flipped.value = false;
}
</script>

<style scoped>
.review-wrap {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.8rem;
}
@media (max-width: 720px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.stat-box {
  padding: 0.9rem 1.05rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.s-lbl {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
}
.s-val {
  font-family: var(--font-mono);
  font-size: 1.35rem;
  color: var(--ink-primary);
}
.s-val.ok {
  color: var(--accent-emerald);
}
.s-val.warn {
  color: var(--accent-rose);
}

.deck-bar {
  padding: 0.9rem 1.1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
}
.fc-note {
  display: grid;
  gap: 0.55rem;
  font-size: 0.88rem;
}
.fc-note textarea {
  width: 100%;
  resize: vertical;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  padding: 0.7rem;
  font: inherit;
  background: var(--bg-surface);
  color: var(--ink-primary);
}
.deck-bar small { color: var(--ink-muted); }
.deck-bar .seg-group { flex-wrap: wrap; }
.io-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.flashcard {
  padding: 1.5rem 1.65rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.fc-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.fc-counter {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--ink-muted);
}
.fc-ai-btn {
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  border: 1px solid rgba(48, 112, 179, 0.35);
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
  font-size: 0.74rem;
  font-weight: 600;
  transition: background-color 140ms var(--ease-out), color 140ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .fc-ai-btn:hover {
    background: var(--tum-blue);
    color: #ffffff;
  }
}
.fc-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.35rem;
}
.fc-fig {
  display: flex;
  justify-content: center;
}
.fc-fig :deep(svg) {
  max-width: 400px;
  width: 100%;
  height: auto;
}
.fc-reveal-row {
  padding-top: 0.5rem;
}

.fc-back {
  border-top: 1px solid var(--border-subtle);
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.fc-steps {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.fc-step {
  border-left: 3px solid var(--tum-blue);
  padding-left: 0.9rem;
}
.fc-step-lbl {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--tum-blue-dark);
  margin-bottom: 0.25rem;
}
.fc-traps {
  background: var(--accent-rose-soft);
  border-radius: 9px;
  padding: 0.75rem 1rem;
  font-size: 0.85rem;
  color: var(--ink-primary);
}
.fc-traps ul {
  margin: 0.35rem 0 0;
  padding-left: 1.2rem;
}
.fc-rate-row {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.rate-lbl {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-muted);
}
.rate-btns {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.r-again {
  border-color: #fda4af;
  color: var(--accent-rose);
}
.r-hard {
  border-color: #fcd34d;
  color: var(--accent-amber);
}
.r-good {
  border-color: #93c5fd;
  color: var(--tum-blue-dark);
}
.r-easy {
  border-color: #6ee7b7;
  color: var(--accent-emerald);
}

.empty-card {
  padding: 2.5rem;
  text-align: center;
}
</style>
