<template>
  <div class="qbank">
    <!-- Filter & Progress Header -->
    <div class="qbank-bar surface-card">
      <div v-if="tiers.size > 1" class="tier-tabs" role="tablist">
        <button type="button" class="t-tab" :class="{ active: tier === 'all' }" @click="tier = 'all'">
          All <span class="cnt">{{ questions.length }}</span>
        </button>
        <button type="button" class="t-tab" :class="{ active: tier === 'past-exam' }" @click="tier = 'past-exam'">
          Past Exams <span class="cnt">{{ countTier('past-exam') }}</span>
        </button>
        <button type="button" class="t-tab" :class="{ active: tier === 'textbook-exercise' }" @click="tier = 'textbook-exercise'">
          Textbook &amp; Ex <span class="cnt">{{ countTier('textbook-exercise') }}</span>
        </button>
        <button type="button" class="t-tab" :class="{ active: tier === 'prediction' }" @click="tier = 'prediction'">
          Predictions <span class="cnt">{{ countTier('prediction') }}</span>
        </button>
      </div>

      <div class="sub-filters">
        <select v-model="topicFilter" class="topic-select" aria-label="Filter by topic">
          <option value="all">All topics</option>
          <option v-for="t in topics" :key="t" :value="t">{{ t }}</option>
        </select>
        <input
          v-model="search"
          type="search"
          class="search-input"
          placeholder="Search problems, formulas, or exam years…"
        />
        <div class="seg-group mode-switch" role="group" aria-label="Study mode">
          <button type="button" class="seg-btn" :class="{ active: studyMode === 'test' }" @click="setStudyMode('test')">
            Test Mode
          </button>
          <button type="button" class="seg-btn" :class="{ active: studyMode === 'review' }" @click="setStudyMode('review')">
            Review All
          </button>
        </div>
        <span class="prog-pill">
          ✓ {{ reviewedCount }} / {{ questions.length }} reviewed
        </span>
      </div>
    </div>

    <!-- Question Cards -->
    <div class="q-list">
      <article
        v-for="(q, idx) in filteredQuestions"
        :key="q.id"
        :id="q.id"
        class="q-card surface-card"
        :class="{
          reviewed: !!store.reviewed[q.id],
          wrong: !!store.wrongBook[q.id],
          'is-split': hasOpenPanel(q.id),
        }"
      >
        <!-- Card Meta Header -->
        <div class="q-head">
          <div class="q-badges">
            <span class="q-index">#{{ idx + 1 }}</span>
            <span class="tier-badge" :class="`tier-${q.tier}`">
              {{ tierLabel(q.tier) }}
            </span>
            <span class="src-tag">{{ q.source }}</span>
            <span class="topic-tag">{{ q.topic }}</span>
            <span class="diff-dot" :class="`d-${q.difficulty}`">{{ q.difficulty }}</span>
          </div>
          <div class="q-quick-actions">
            <template v-if="q.tier === 'past-exam'">
              <a v-for="(id, i) in variantByExamId.get(q.id)" :key="id"
                class="icon-btn variant-link" :href="`#${id}`" :data-practice-jump="id" :data-return-step="q.id">
                ✦ Concept-Twist Prediction{{ i ? " " + (i + 1) : "" }} →
              </a>
            </template>
            <a v-if="q.variantOf" class="icon-btn variant-link" :href="`#${q.variantOf}`"
              :data-practice-jump="q.variantOf">← Original Past Exam</a>
            <button
              v-if="aiVisible"
              type="button"
              class="icon-btn ai-q-btn"
              title="Ask about this problem with its practice steps and your current attempt"
              @click="askAiAbout(q)"
            >
              ✦ Ask AI
            </button>
            <button
              type="button"
              class="icon-btn"
              :class="{ active: !!store.reviewed[q.id] }"
              title="Mark reviewed"
              @click="toggleReviewed(q.id)"
            >
              {{ store.reviewed[q.id] ? "✓ Reviewed" : "Mark done" }}
            </button>
            <button
              type="button"
              class="icon-btn warn"
              :class="{ active: !!store.wrongBook[q.id] }"
              title="Add to wrong book"
              @click="toggleWrong(q.id)"
            >
              {{ store.wrongBook[q.id] ? "⚑ Wrong book" : "⚑ Flag" }}
            </button>
          </div>
        </div>

        <!-- 4-Stage Progressive Exam Scaffold (pinned above split view for side-by-side study) -->
        <div class="scaffold-bar" :class="{ 'is-sticky': hasOpenPanel(q.id) }">
          <button
            type="button"
            class="scaf-btn"
            :class="{ open: isPanelOpen(q.id, 'givens') }"
            @click="togglePanel(q.id, 'givens')"
          >
            1. Givens &amp; Prompt Signals
          </button>
          <button
            type="button"
            class="scaf-btn"
            :class="{ open: isPanelOpen(q.id, 'formulas') }"
            @click="togglePanel(q.id, 'formulas')"
          >
            2. Formulas &amp; Math Tools
          </button>
          <button
            type="button"
            class="scaf-btn primary"
            :class="{ open: revealedStepCount(q.id) > 0 }"
            @click="revealNextStep(q)"
          >
            {{
              revealedStepCount(q.id) === 0
                ? `3. Reveal Step 1 / ${q.steps.length}`
                : revealedStepCount(q.id) < q.steps.length
                  ? `Reveal Next Step (${revealedStepCount(q.id)}/${q.steps.length})`
                  : `All ${q.steps.length} Steps Shown (Hide)`
            }}
          </button>
          <button
            type="button"
            class="scaf-btn warn"
            :class="{ open: isPanelOpen(q.id, 'traps') }"
            @click="togglePanel(q.id, 'traps')"
          >
            4. Exam Traps ({{ q.trapsHtml.length }})
          </button>
          <button
            type="button"
            class="scaf-btn"
            :class="{ open: isPanelOpen(q.id, 'notes') }"
            @click="togglePanel(q.id, 'notes')"
          >
            ✎ Note {{ store.notes[q.id] ? "•" : "" }}
          </button>
          <button
            v-if="hasOpenPanel(q.id)"
            type="button"
            class="scaf-btn scaf-close-btn"
            title="Collapse side panel"
            @click="closeAllPanels(q.id)"
          >
            ✕ Close pane
          </button>
        </div>

        <div class="q-split-body">
          <div class="q-left">
            <h3 class="q-title" v-html="q.titleHtml"></h3>

            <div v-if="q.provenance" class="provenance-bar">
              <strong>Provenance:</strong> {{ q.provenance }}
            </div>

            <!-- Exam Figure -->
            <div v-if="q.figureId && figures[q.figureId]" class="q-figure" v-html="figures[q.figureId]"></div>

            <!-- Prompt -->
            <div class="q-prompt" v-html="q.promptHtml"></div>

            <!-- Interactive All-or-Nothing Multiple Choice -->
            <div v-if="q.kind === 'all-or-nothing' && q.options" class="aon-box">
              <div class="aon-head">
                <span class="pill pill-rose">All-or-Nothing Grading</span>
                <span class="aon-sub">Select every true statement, then click Check.</span>
              </div>
              <div class="aon-list">
                <label
                  v-for="(opt, oi) in q.options"
                  :key="oi"
                  class="aon-opt"
                  :class="optionStateClass(q.id, oi, opt.correct)"
                >
                  <input
                    type="checkbox"
                    :checked="isSelected(q.id, oi)"
                    @change="toggleOption(q.id, oi)"
                  />
                  <div class="aon-opt-body">
                    <div v-html="opt.textHtml"></div>
                    <div v-if="aonChecked[q.id]" class="aon-why" v-html="opt.whyHtml"></div>
                  </div>
                </label>
              </div>
              <div class="aon-actions">
                <button type="button" class="btn btn-primary" @click="checkAon(q)">
                  Check All-or-Nothing Answer
                </button>
                <button v-if="aonChecked[q.id]" type="button" class="btn btn-ghost" @click="resetAon(q.id)">
                  Reset Selection
                </button>
                <span v-if="aonChecked[q.id]" class="aon-verdict" :class="aonPerfect(q) ? 'ok' : 'bad'">
                  {{ aonVerdictText(q) }}
                </span>
              </div>
            </div>

            <!-- Interactive Numeric Self-Check -->
            <div v-if="q.numericChecks && q.numericChecks.length" class="num-box">
              <div class="num-head">Numeric Self-Check (accepts fractions or decimals)</div>
              <div class="num-grid">
                <div v-for="(nc, ni) in q.numericChecks" :key="ni" class="num-item">
                  <label class="num-label">{{ nc.label }}</label>
                  <div class="num-input-row">
                    <input
                      v-model="numInputs[`${q.id}:${ni}`]"
                      type="text"
                      class="num-input"
                      :placeholder="nc.placeholder ?? 'Enter value'"
                      @keydown.enter="checkNumeric(q.id, ni, nc)"
                    />
                    <button type="button" class="btn" @click="checkNumeric(q.id, ni, nc)">Check</button>
                    <span
                      v-if="numVerdicts[`${q.id}:${ni}`]"
                      class="num-verdict"
                      :class="numVerdicts[`${q.id}:${ni}`].ok ? 'ok' : 'bad'"
                    >
                      {{ numVerdicts[`${q.id}:${ni}`].msg }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="hasOpenPanel(q.id)" class="q-right">
            <!-- Panel 1: Givens -->
            <div v-if="isPanelOpen(q.id, 'givens')" class="scaf-panel givens-panel" :data-panel-key="`${q.id}:givens`">
              <div class="panel-eyebrow">Exam Perspective · Extracted Knowns</div>
              <ol class="givens-list">
                <li v-for="(g, gi) in q.givensHtml" :key="gi" v-html="g"></li>
              </ol>
              <AtomDeck compact heading="Prompt Signals → Proof Moves" :atoms="linkedAtoms(q, 'move')" />
            </div>

            <!-- Panel 2: Linked Cheat-Sheet Formula Cards -->
            <div v-if="isPanelOpen(q.id, 'formulas')" class="scaf-panel formulas-panel" :data-panel-key="`${q.id}:formulas`">
              <div v-if="q.formulaRefs.length" class="panel-eyebrow">Cheat-Sheet Linked Formulas</div>
              <div class="f-cards">
                <div v-for="fid in q.formulaRefs" :key="fid" class="f-mini">
                  <template v-if="formulas[fid]">
                    <div class="f-mini-top">
                      <span class="f-id">{{ fid }}</span>
                      <strong>{{ formulas[fid].title }}</strong>
                      <button type="button" class="mini-link-btn no-print" :aria-pressed="!!store.savedIds[fid]"
                        @click="toggleSavedId(fid)">{{ store.savedIds[fid] ? "★ Saved" : "+ Save to A4" }}</button>
                      <span class="f-src">{{ formulas[fid].source }}</span>
                    </div>
                    <div class="f-math" v-html="formulas[fid].latexHtml"></div>
                    <div class="f-int" v-html="formulas[fid].intuitionHtml"></div>
                  </template>
                </div>
              </div>
              <AtomDeck compact heading="Prerequisite Math Theorems Used" :atoms="linkedAtoms(q, 'theorem')" />
            </div>

            <!-- Panel 3: Step-by-Step Progressive Derivation -->
            <div v-if="revealedStepCount(q.id) > 0" class="scaf-panel steps-panel" :data-panel-key="`${q.id}:steps`">
              <div class="steps-head-row">
                <span class="panel-eyebrow">Step-by-Step Solution</span>
                <button
                  v-if="revealedStepCount(q.id) < q.steps.length"
                  type="button"
                  class="mini-link-btn"
                  @click="stepCounts[q.id] = q.steps.length"
                >
                  Show all steps
                </button>
              </div>
              <div class="steps-stack">
                <div
                  v-for="(st, si) in q.steps.slice(0, revealedStepCount(q.id))"
                  :key="si"
                  class="step-item"
                >
                  <div class="step-header">
                    <span class="step-label">{{ st.label }}</span>
                    <span v-if="st.points" class="step-pts">{{ st.points }}</span>
                  </div>
                  <div v-if="st.figureId && figures[st.figureId]" class="step-figure" v-html="figures[st.figureId]"></div>
                  <div class="step-body" v-html="st.contentHtml"></div>
                </div>
              </div>

              <!-- Quick Spaced-Repetition Rating Footer -->
              <div class="srs-row">
                <span class="srs-lbl">Schedule next review:</span>
                <button type="button" class="srs-btn r1" @click="rateCard(q.id, 1)">Again</button>
                <button type="button" class="srs-btn r2" @click="rateCard(q.id, 2)">Hard</button>
                <button type="button" class="srs-btn r3" @click="rateCard(q.id, 3)">Good</button>
                <button type="button" class="srs-btn r4" @click="rateCard(q.id, 4)">Easy</button>
                <span v-if="store.srs[q.id]" class="srs-status">
                  Next due in {{ store.srs[q.id].interval }}d
                </span>
                <button
                  v-if="q.trapsHtml.length"
                  type="button"
                  class="mini-link-btn srs-trap-btn"
                  @click="togglePanel(q.id, 'traps')"
                >
                  {{ isPanelOpen(q.id, 'traps') ? 'Hide Exam Traps' : `4. Exam Traps (${q.trapsHtml.length}) ↓` }}
                </button>
              </div>
            </div>

            <!-- Panel 4: Exam Traps -->
            <div v-if="isPanelOpen(q.id, 'traps')" class="scaf-panel traps-panel" :data-panel-key="`${q.id}:traps`">
              <div class="panel-eyebrow">Common Mistakes &amp; Correction Notes</div>
              <ul class="traps-list">
                <li v-for="(tr, ti) in q.trapsHtml" :key="ti" v-html="tr"></li>
              </ul>
            </div>

            <!-- Panel 5: Personal Note (sticky while scrolling through steps/formulas/traps) -->
            <div v-if="isPanelOpen(q.id, 'notes')" class="scaf-panel notes-panel" :data-panel-key="`${q.id}:notes`">
              <div class="notes-head">
                <div class="panel-eyebrow">Personal Cheat-Sheet Note</div>
                <button
                  type="button"
                  class="mini-link-btn note-close-btn"
                  title="Hide note panel"
                  @click="togglePanel(q.id, 'notes')"
                >
                  ✕ Hide
                </button>
              </div>
              <CloudStatus />
              <textarea
                :value="store.notes[q.id] ?? ''"
                rows="3"
                class="note-area" aria-label="Personal Cheat-Sheet Note"
                placeholder="Jot your own memory hook, calculation shortcut, or what to copy to your exam cheat sheet…"
                @input="updateNote(q.id, ($event.target as HTMLTextAreaElement).value)"
              ></textarea>
            </div>
          </div>
        </div>
      </article>

      <div v-if="filteredQuestions.length === 0" class="empty-state surface-card">
        No problems match your current filter. Try clearing the search box or switching tiers.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted, onUnmounted, watch } from "vue";
import CloudStatus from "./CloudStatus.vue";
import AtomDeck from "./AtomDeck.vue";
import { APP_CONFIG } from "../lib/config";
import { isAiTutorVisible } from "../lib/client/ai-preview";
import type { RenderedAtom, RenderedQuestion, RenderedFormula, NumericCheck, QuestionTier } from "../lib/types";
import { setNote, setReviewed, setWrong, toggleSavedId, loadStore, saveStore, applySm2, parseNumericInput, scoreAonOptions, type Rating, emptyStore } from "../lib/sm2";

const props = defineProps<{
  atoms?: Record<string, RenderedAtom>;
  questions: RenderedQuestion[];
  formulas: Record<string, RenderedFormula>;
  figures: Record<string, string>;
}>();

function linkedAtoms(q: RenderedQuestion, kind: RenderedAtom["kind"]): RenderedAtom[] {
  return (q.atomRefs ?? []).map((id) => props.atoms?.[id])
    .filter((a): a is RenderedAtom => a?.kind === kind);
}

const tier = ref<"all" | QuestionTier>("all");
const topicFilter = ref("all");
const search = ref("");
const studyMode = ref<"test" | "review">("test");

function setStudyMode(mode: "test" | "review") {
  studyMode.value = mode;
  for (const q of props.questions) {
    stepCounts[q.id] = mode === "review" ? q.steps.length : 0;
  }
}

const store = ref(emptyStore());
const aiVisible = ref(APP_CONFIG.aiTutorEnabled);

const openPanels = reactive<Record<string, boolean>>({});
const stepCounts = reactive<Record<string, number>>({});
const aonSelections = reactive<Record<string, Record<number, boolean>>>({});
const aonChecked = reactive<Record<string, boolean>>({});
const numInputs = reactive<Record<string, string>>({});
const numVerdicts = reactive<Record<string, { ok: boolean; msg: string }>>({});

const syncLocalStore = () => {
  store.value = loadStore();
};

type FocusRequest = { id: string; requestId: number };

declare global {
  interface Window {
    __parabolPendingFocus?: FocusRequest;
  }
}

async function handleFocusQuestion(detail: FocusRequest) {
  if (!props.questions.some(q => q.id === detail.id)) return;
  if (!filteredQuestions.value.some(q => q.id === detail.id)) {
    tier.value = "all";
    topicFilter.value = "all";
    search.value = "";
  }
  await nextTick();
  if (window.__parabolPendingFocus?.requestId === detail.requestId) {
    delete window.__parabolPendingFocus;
  }
  window.dispatchEvent(new CustomEvent("parabol:question-ready", { detail }));
}

function onFocusQuestion(event: Event) {
  handleFocusQuestion((event as CustomEvent<FocusRequest>).detail);
}

onMounted(() => {
  aiVisible.value = isAiTutorVisible();
  syncLocalStore();
  notifyProgress();
  window.addEventListener("ml-study-updated", syncLocalStore);
  window.addEventListener("parabol:focus-question", onFocusQuestion);
  if (window.__parabolPendingFocus) handleFocusQuestion(window.__parabolPendingFocus);
});

onUnmounted(() => {
  window.removeEventListener("ml-study-updated", syncLocalStore);
  window.removeEventListener("parabol:focus-question", onFocusQuestion);
});

const variantByExamId = computed(() => {
  const variants = new Map<string, string[]>();
  for (const { id, variantOf } of props.questions) {
    if (variantOf) variants.set(variantOf, [...(variants.get(variantOf) ?? []), id]);
  }
  return variants;
});

const tiers = computed(() => new Set(props.questions.map((q) => q.tier)));
const topics = computed(() => [...new Set(props.questions.map((q) => q.topic))]);
const reviewedCount = computed(
  () => props.questions.filter((q) => !!store.value.reviewed[q.id]).length
);

function countTier(t: QuestionTier) {
  return props.questions.filter((q) => q.tier === t).length;
}

function tierLabel(t: QuestionTier) {
  if (t === "past-exam") return "Past Exam";
  if (t === "textbook-exercise") return "Textbook & Exercise";
  return "Exam Prediction";
}

const filteredQuestions = computed(() => {
  const qStr = search.value.trim().toLowerCase();
  return props.questions.filter((q) => {
    if (tier.value !== "all" && q.tier !== tier.value) return false;
    if (topicFilter.value !== "all" && q.topic !== topicFilter.value) return false;
    if (qStr) {
      const hay = `${q.title} ${q.source} ${q.topic} ${q.promptHtml}`.toLowerCase();
      if (!hay.includes(qStr)) return false;
    }
    return true;
  });
});

function notifyProgress() {
  nextTick(() => window.dispatchEvent(new CustomEvent("parabol:qbank-sync")));
}

watch(filteredQuestions, notifyProgress);
watch([() => store.value.reviewed, () => store.value.wrongBook], notifyProgress, { deep: true });

function hasOpenPanel(qId: string): boolean {
  return isPanelOpen(qId, "givens") || isPanelOpen(qId, "formulas") ||
    revealedStepCount(qId) > 0 || isPanelOpen(qId, "traps") || isPanelOpen(qId, "notes");
}

function closeAllPanels(qId: string) {
  for (const panel of ["givens", "formulas", "traps", "notes"]) {
    openPanels[`${qId}:${panel}`] = false;
  }
  stepCounts[qId] = 0;
}

function scrollToPanel(key: string) {
  nextTick(() => {
    const el = document.querySelector<HTMLElement>(`[data-panel-key="${CSS.escape(key)}"]`);
    if (!el) return;
    const controls = el.closest(".q-card")?.querySelector<HTMLElement>(".scaffold-bar");
    if (!controls) return;
    // The desktop buttons can wrap. On phones the grid becomes a single scrollable row.
    el.style.setProperty("--scaffold-space", Math.max(64, controls.offsetHeight + 8) + "px");
    const active = controls.querySelector<HTMLElement>(".scaf-btn:focus") ??
      controls.querySelector<HTMLElement>(".scaf-btn.open");
    if (active && controls.scrollWidth > controls.clientWidth) {
      controls.scrollLeft = active.offsetLeft - (controls.clientWidth - active.offsetWidth) / 2;
    }
    const { top, height } = el.getBoundingClientRect();
    const stickyTop = parseFloat(getComputedStyle(el).scrollMarginTop);
    const fold = window.innerHeight - 90;
    if (top < stickyTop || top > fold) {
      // "nearest" can hide the heading if the panel is taller than the reading area.
      el.scrollIntoView({ behavior: "smooth", block: height > fold - stickyTop ? "start" : "nearest" });
    }
  });
}

function isPanelOpen(qid: string, panel: string) {
  return !!openPanels[`${qid}:${panel}`];
}
function togglePanel(qid: string, panel: string) {
  const key = `${qid}:${panel}`;
  openPanels[key] = !openPanels[key];
  if (!openPanels[key]) return;
  if (panel === "notes") {
    // Notes panel is sticky in the viewport—focus without yanking scroll away from current step.
    nextTick(() => {
      const area = document.querySelector<HTMLTextAreaElement>(
        `[data-panel-key="${CSS.escape(key)}"] textarea`
      );
      area?.focus({ preventScroll: true });
    });
    return;
  }
  scrollToPanel(key);
}

function revealedStepCount(qid: string) {
  return stepCounts[qid] ?? 0;
}
function revealNextStep(q: RenderedQuestion) {
  const cur = stepCounts[q.id] ?? 0;
  if (cur < q.steps.length) {
    stepCounts[q.id] = cur + 1;
    if (cur === 0) scrollToPanel(`${q.id}:steps`);
  } else {
    stepCounts[q.id] = 0;
  }
}

function isSelected(qid: string, idx: number) {
  return !!aonSelections[qid]?.[idx];
}
function toggleOption(qid: string, idx: number) {
  if (!aonSelections[qid]) aonSelections[qid] = {};
  aonSelections[qid][idx] = !aonSelections[qid][idx];
}
function aonSummary(q: RenderedQuestion) {
  return scoreAonOptions(q.options, aonSelections[q.id]);
}
function aonPerfect(q: RenderedQuestion) {
  return aonSummary(q).exact;
}
function aonVerdictText(q: RenderedQuestion) {
  const s = aonSummary(q);
  if (!s.grouped) {
    return s.exact
      ? "✓ Exact match — Full Credit!"
      : "✗ Not exact — 0 pts under TUM All-or-Nothing rule (flagged to Wrong Book)";
  }
  const breakdown = s.parts.map((p) => `${p.group} ${p.exact ? "✓" : "✗"} (${p.earned}/${p.total})`).join(" · ");
  if (s.exact) {
    return `✓ All parts exact — Full Credit (${s.earned}/${s.total} pts)! ${breakdown}`;
  }
  return `◐ ${s.earned}/${s.total} pts by independent part — ${breakdown} (flagged to Wrong Book)`;
}
function checkAon(q: RenderedQuestion) {
  aonChecked[q.id] = true;
  if (aonPerfect(q)) {
    setReviewed(store.value, q.id, true);
  } else {
    setWrong(store.value, q.id, true);
  }
  saveStore(store.value);
}
function resetAon(qid: string) {
  aonSelections[qid] = {};
  aonChecked[qid] = false;
}
function optionStateClass(qid: string, idx: number, correct: boolean) {
  if (!aonChecked[qid]) return isSelected(qid, idx) ? "selected" : "";
  const sel = isSelected(qid, idx);
  if (sel && correct) return "opt-correct";
  if (sel && !correct) return "opt-wrong";
  if (!sel && correct) return "opt-missed";
  return "";
}

function checkNumeric(qid: string, ni: number, nc: NumericCheck) {
  const key = `${qid}:${ni}`;
  const val = parseNumericInput(numInputs[key] ?? "");
  if (val === null) {
    numVerdicts[key] = { ok: false, msg: "Enter a number or fraction" };
    return;
  }
  const tol = nc.tolerance ?? 0.01;
  if (Math.abs(val - nc.expected) <= tol) {
    numVerdicts[key] = { ok: true, msg: `✓ Correct (${nc.displayExpected})` };
  } else {
    numVerdicts[key] = { ok: false, msg: `✗ Try again (hint: reveal Formula or Step 1)` };
  }
}

function toggleReviewed(qid: string) {
  setReviewed(store.value, qid, !store.value.reviewed[qid]);
  saveStore(store.value);
}
function toggleWrong(qid: string) {
  setWrong(store.value, qid, !store.value.wrongBook[qid]);
  saveStore(store.value);
}
function updateNote(qid: string, txt: string) {
  setNote(store.value, qid, txt);
  saveStore(store.value);
}
function rateCard(qid: string, rating: Rating) {
  setReviewed(store.value, qid, true);
  store.value.srs[qid] = applySm2(store.value.srs[qid], rating, store.value.reviewed[qid]);
  if (rating === 1) setWrong(store.value, qid, true);
  saveStore(store.value);
}

function askAiAbout(q: RenderedQuestion) {
  const attemptParts: string[] = [];

  if (q.kind === "all-or-nothing" && q.raw.options) {
    const picked = q.raw.options
      .map((opt, idx) => (isSelected(q.id, idx) ? `Option ${idx + 1}: "${opt.text}" (${opt.correct ? "TRUE" : "FALSE"})` : null))
      .filter(Boolean);
    if (picked.length > 0 || aonChecked[q.id]) {
      attemptParts.push(
        `All-or-Nothing selection${aonChecked[q.id] ? " (checked)" : " (in progress)"}: ${picked.length ? picked.join("; ") : "none selected"}`
      );
    }
  }

  if (q.numericChecks && q.numericChecks.length > 0) {
    const entered = q.numericChecks
      .map((nc, ni) => {
        const rawVal = (numInputs[`${q.id}:${ni}`] ?? "").trim();
        if (!rawVal) return null;
        const verdict = numVerdicts[`${q.id}:${ni}`];
        return `${nc.label} = "${rawVal}"${verdict ? ` [${verdict.ok ? "correct" : "wrong"}]` : ""}`;
      })
      .filter(Boolean);
    if (entered.length > 0) {
      attemptParts.push(`Numeric self-check inputs: ${entered.join("; ")}`);
    }
  }

  const seenSteps = revealedStepCount(q.id);
  if (seenSteps > 0) {
    attemptParts.push(`Student has already revealed ${seenSteps} of ${q.steps.length} solution steps.`);
  }
  if (store.value.notes[q.id]) {
    attemptParts.push(`Student personal note on this problem: "${store.value.notes[q.id]}"`);
  }

  const linkedFormulas = q.formulaRefs
    .map((fid) => props.formulas[fid])
    .filter(Boolean)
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
          ...q.raw,
          studentAttempt: attemptParts.length ? attemptParts.join("\n") : undefined,
        },
        linkedFormulas,
      },
    })
  );
}
</script>

<style scoped>
.qbank {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.qbank-bar {
  padding: 1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.tier-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.t-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.42rem 0.82rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition: background-color 150ms var(--ease-out), border-color 150ms var(--ease-out), color 150ms var(--ease-out), transform 120ms var(--ease-out);
}
.t-tab:active {
  transform: scale(0.96);
}
.t-tab.active {
  background: var(--ink-primary);
  border-color: var(--ink-primary);
  color: #ffffff;
}
.cnt {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 0.05rem 0.42rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
}
.t-tab.active .cnt {
  background: rgba(255, 255, 255, 0.22);
}

.sub-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
}
.topic-select,
.search-input {
  padding: 0.45rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  font-family: var(--font-sans);
  font-size: 0.84rem;
  color: var(--ink-primary);
}
.search-input {
  flex: 1;
  min-width: 200px;
}
.prog-pill {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--accent-emerald);
  background: var(--accent-emerald-soft);
  padding: 0.34rem 0.72rem;
  border-radius: 999px;
}

.q-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.q-card {
  padding: 1.35rem 1.45rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  border-left: 4px solid var(--border-strong);
  scroll-margin-top: calc(var(--topbar-h, 57px) + var(--ch-prog-h, 42px) + 14px);
  transition: border-color 180ms var(--ease-out);
}
.q-card.reviewed {
  border-left-color: #059669;
}
.q-card.wrong {
  border-left-color: #e11d48;
}

.q-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.q-badges {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}
.q-index {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--ink-muted);
}

.tier-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
}
.tier-past-exam {
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.tier-textbook-exercise {
  background: var(--accent-violet-soft);
  color: var(--accent-violet);
}
.tier-prediction {
  background: var(--accent-amber-soft);
  color: var(--accent-amber);
}

.src-tag {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ink-primary);
  background: var(--bg-subtle);
  padding: 0.14rem 0.5rem;
  border-radius: 5px;
}
.topic-tag {
  font-size: 0.74rem;
  color: var(--ink-muted);
}
.diff-dot {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.1rem 0.42rem;
  border-radius: 4px;
}
.d-easy {
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
}
.d-medium {
  background: var(--accent-amber-soft);
  color: var(--accent-amber);
}
.d-hard {
  background: var(--accent-rose-soft);
  color: var(--accent-rose);
}

.icon-btn.variant-link {
  background: var(--tum-blue);
  color: white;
  border-color: var(--tum-blue);
}
.q-quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.icon-btn {
  padding: 0.28rem 0.65rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition: transform 120ms var(--ease-out), background-color 150ms var(--ease-out);
}
.icon-btn:active {
  transform: scale(0.96);
}
.icon-btn.active {
  background: var(--accent-emerald-soft);
  border-color: #10b981;
  color: var(--accent-emerald);
}
.icon-btn.warn.active {
  background: var(--accent-rose-soft);
  border-color: #fda4af;
  color: var(--accent-rose);
}
.icon-btn.ai-q-btn {
  border-color: rgba(48, 112, 179, 0.35);
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
@media (hover: hover) and (pointer: fine) {
  .icon-btn.ai-q-btn:hover {
    background: var(--tum-blue);
    border-color: var(--tum-blue);
    color: #ffffff;
  }
}

.q-title {
  margin: 0;
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--ink-primary);
  line-height: 1.35;
}

.provenance-bar {
  font-size: 0.8rem;
  color: var(--accent-amber);
  background: var(--accent-amber-soft);
  padding: 0.45rem 0.75rem;
  border-radius: 8px;
}

.q-figure,
.step-figure {
  display: flex;
  justify-content: center;
  padding: 0.6rem;
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
}
.step-figure {
  margin: 0.55rem 0 0.7rem;
}
.q-figure :deep(svg),
.step-figure :deep(svg) {
  max-width: 420px;
  width: 100%;
  height: auto;
}

.q-prompt {
  font-size: 0.94rem;
  color: var(--ink-primary);
}
.q-prompt :deep(p:first-child) {
  margin-top: 0;
}
.q-prompt :deep(p:last-child) {
  margin-bottom: 0;
}

/* All-or-Nothing MC */
.aon-box {
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.95rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}
.aon-head {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.aon-sub {
  font-size: 0.8rem;
  color: var(--ink-muted);
}
.aon-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.aon-opt {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.65rem 0.8rem;
  border-radius: 9px;
  border: 1.5px solid var(--border-subtle);
  background: #ffffff;
  cursor: pointer;
  font-size: 0.88rem;
  transition: border-color 140ms var(--ease-out), background-color 140ms var(--ease-out);
}
.aon-opt input {
  margin-top: 0.25rem;
  accent-color: var(--tum-blue);
}
.aon-opt.selected {
  border-color: var(--tum-blue);
  background: var(--tum-blue-soft);
}
.aon-opt.opt-correct {
  border-color: #10b981;
  background: var(--accent-emerald-soft);
}
.aon-opt.opt-wrong {
  border-color: #f43f5e;
  background: var(--accent-rose-soft);
}
.aon-opt.opt-missed {
  border-color: #f59e0b;
  background: var(--accent-amber-soft);
}
.aon-why {
  margin-top: 0.35rem;
  font-size: 0.81rem;
  color: var(--ink-secondary);
  border-top: 1px dashed var(--border-strong);
  padding-top: 0.3rem;
}
.aon-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
}
.aon-verdict {
  font-size: 0.83rem;
  font-weight: 700;
}
.aon-verdict.ok {
  color: var(--accent-emerald);
}
.aon-verdict.bad {
  color: var(--accent-rose);
}

/* Numeric Self-Check */
.num-box {
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.85rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.num-head {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--ink-secondary);
}
.num-grid {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.num-label {
  display: block;
  font-size: 0.82rem;
  color: var(--ink-secondary);
  margin-bottom: 0.25rem;
}
.num-input-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.num-input {
  width: 160px;
  padding: 0.42rem 0.65rem;
  border-radius: 7px;
  border: 1px solid var(--border-strong);
  font-family: var(--font-mono);
  font-size: 0.86rem;
  background: #ffffff;
}
.num-verdict {
  font-size: 0.82rem;
  font-weight: 600;
}
.num-verdict.ok {
  color: var(--accent-emerald);
}
.num-verdict.bad {
  color: var(--accent-rose);
}

/* 4-Stage Scaffold Bar */
.scaffold-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  padding-top: 0.35rem;
  border-top: 1px solid var(--border-subtle);
}
.scaffold-bar.is-sticky {
  position: sticky;
  top: calc(var(--topbar-h, 57px) + var(--ch-prog-h, 0px));
  z-index: 20;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  margin: 0 -1.45rem;
  padding: 0.55rem 1.45rem;
  border-block: 1px solid var(--border-subtle);
}
@media (max-width: 640px) {
  .scaffold-bar.is-sticky {
    display: flex !important;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    margin: 0 -1rem;
    padding: 0.45rem 1rem;
  }
  .scaffold-bar.is-sticky .scaf-btn {
    flex-shrink: 0;
    white-space: nowrap;
  }
}
.scaf-btn {
  padding: 0.42rem 0.78rem;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition: transform 130ms var(--ease-out), background-color 150ms var(--ease-out), border-color 150ms var(--ease-out);
}
.scaf-btn:active {
  transform: scale(0.97);
}
.scaf-btn.open {
  background: var(--bg-subtle);
  border-color: var(--ink-primary);
  color: var(--ink-primary);
}
.scaf-btn.primary {
  background: var(--ink-primary);
  border-color: var(--ink-primary);
  color: #ffffff;
}
.scaf-btn.warn.open {
  background: var(--accent-rose-soft);
  border-color: #fda4af;
  color: var(--accent-rose);
}

.scaf-panel {
  scroll-margin-top: calc(var(--topbar-h, 57px) + var(--ch-prog-h, 0px) + var(--scaffold-space, 64px));
  scroll-margin-bottom: 90px;
  border-radius: 10px;
  padding: 0.9rem 1.05rem;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
}
.panel-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-muted);
  margin-bottom: 0.5rem;
}

.givens-list,
.traps-list {
  margin: 0;
  padding-left: 1.25rem;
  font-size: 0.87rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.traps-panel {
  background: var(--accent-rose-soft);
  border-color: #fecdd3;
}
.traps-panel .panel-eyebrow {
  color: var(--accent-rose);
}

.f-cards {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.f-mini {
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 0.75rem 0.9rem;
}
.f-mini-top {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-size: 0.84rem;
}
.f-id {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  background: var(--tum-blue);
  color: #ffffff;
  padding: 0.1rem 0.45rem;
  border-radius: 5px;
}
.f-src {
  margin-left: auto;
  font-size: 0.73rem;
  color: var(--ink-muted);
}
.f-math {
  margin: 0.45rem 0;
  overflow-x: auto;
}
.f-int {
  font-size: 0.82rem;
  color: var(--ink-secondary);
}

.steps-panel {
  background: #ffffff;
  border-color: var(--tum-blue-ring);
}
.steps-head-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.mini-link-btn {
  border: none;
  background: none;
  color: var(--tum-blue);
  font-size: 0.78rem;
  font-weight: 600;
}
.steps-stack {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.step-item {
  border-left: 3px solid var(--tum-blue);
  padding-left: 0.9rem;
}
.step-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
}
.step-label {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--tum-blue-dark);
}
.step-pts {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
}
.step-body {
  font-size: 0.89rem;
}
.step-body :deep(p:first-child) {
  margin-top: 0;
}
.step-body :deep(p:last-child) {
  margin-bottom: 0;
}

.srs-row {
  margin-top: 0.85rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border-strong);
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}
.srs-trap-btn {
  margin-left: auto;
  padding: 0.35rem 0;
}
.srs-lbl {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--ink-muted);
}
.srs-btn {
  padding: 0.26rem 0.62rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.75rem;
  font-weight: 700;
  transition: transform 120ms var(--ease-out);
}
.srs-btn:active {
  transform: scale(0.95);
}
.srs-btn.r1 {
  color: var(--accent-rose);
  border-color: #fda4af;
}
.srs-btn.r2 {
  color: var(--accent-amber);
  border-color: #fcd34d;
}
.srs-btn.r3 {
  color: var(--tum-blue-dark);
  border-color: #93c5fd;
}
.srs-btn.r4 {
  color: var(--accent-emerald);
  border-color: #6ee7b7;
}
.srs-status {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-muted);
}

.notes-panel {
  position: sticky;
  top: calc(var(--topbar-h, 57px) + var(--ch-prog-h, 42px) + 56px);
  bottom: 14px;
  z-index: 18;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1.5px solid var(--tum-blue-ring);
  box-shadow: 0 -6px 22px rgba(15, 23, 42, 0.08), 0 6px 18px rgba(15, 23, 42, 0.08);
}
.notes-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
}
.notes-head .panel-eyebrow {
  margin-bottom: 0;
}
.note-close-btn {
  color: var(--ink-muted);
  font-size: 0.74rem;
}
.note-area {
  margin-top: 0.55rem;
  width: 100%;
  max-height: 36vh;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  padding: 0.6rem 0.75rem;
  font-family: var(--font-sans);
  font-size: 0.85rem;
  resize: vertical;
  background: #ffffff;
}

.empty-state {
  padding: 2rem;
  text-align: center;
  color: var(--ink-muted);
}

/* Desktop Split-Screen Side-by-Side Study Layout */
.q-split-body {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}
.q-left,
.q-right {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-width: 0;
}
.scaf-close-btn {
  margin-left: auto;
  color: var(--ink-muted);
  border-style: dashed;
}

@media (min-width: 1024px) {
  .q-card:not(.is-split) .q-left {
    max-width: 820px;
  }
  .q-card.is-split .q-split-body {
    display: grid;
    grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
    gap: 1.5rem;
    align-items: start;
  }
  .q-card.is-split .q-left {
    position: sticky;
    top: calc(var(--topbar-h, 57px) + var(--ch-prog-h, 42px) + 56px);
    max-height: calc(100vh - var(--topbar-h, 57px) - var(--ch-prog-h, 42px) - 72px);
    overflow-y: auto;
    padding-right: 0.45rem;
  }
  .q-card.is-split .q-right {
    align-self: stretch;
    border-left: 1px solid var(--border-subtle);
    padding-left: 1.35rem;
  }
}
</style>
