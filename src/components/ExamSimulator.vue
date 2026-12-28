<template>
  <div class="sim-root">
    <!-- =================================================================== -->
    <!-- STAGE 1: SETUP & READINESS CARD STUDIO                              -->
    <!-- =================================================================== -->
    <div v-if="phase === 'setup'" class="sim-setup">
      <div class="preset-grid">
        <article class="preset-card surface-card">
          <div class="p-top">
            <span class="pill pill-blue">120 min · 9 Problems</span>
            <span class="p-tag">Recommended</span>
          </div>
          <h3>IN2064 Practice Mix</h3>
          <p>
            Draws 1 problem from every exam slot (Problem 1 k-NN/DT through Problem 9 Clustering/EM),
            with all-or-nothing multiple choice and hints locked until submission.
          </p>
          <button type="button" class="btn btn-primary p-btn" @click="startExam('full')">
            Start 120-Min Full Mock →
          </button>
        </article>

        <article class="preset-card surface-card">
          <div class="p-top">
            <span class="pill pill-blue">120 min · 9 Problems</span>
            <span class="p-tag">Altklausuren</span>
          </div>
          <h3>Past-Exam Practice Mix</h3>
          <p>
            Draws one problem per topic, prioritising past-exam questions when available.
          </p>
          <button type="button" class="btn p-btn" @click="startExam('past')">
            Start Past-Exam Mock →
          </button>
        </article>

        <article class="preset-card surface-card">
          <div class="p-top">
            <span class="pill pill-rose">45 min · 5 Problems</span>
            <span class="p-tag">High Yield</span>
          </div>
          <h3>Hard &amp; Prediction Sprint</h3>
          <p>
            Focuses on medium/hard problems, textbook adaptations (Murphy / Bishop / Boyd), and
            2026 isomorphic exam predictions.
          </p>
          <button type="button" class="btn p-btn" @click="startExam('sprint')">
            Start 45-Min Sprint →
          </button>
        </article>

        <article class="preset-card surface-card">
          <div class="p-top">
            <span class="pill pill-neutral">30 min · Adaptive</span>
            <span class="p-tag">{{ wrongCount }} flagged</span>
          </div>
          <h3>Wrong-Book Rescue Drill</h3>
          <p>
            Builds a targeted timed test straight from your flagged Wrong Book problems so you close
            every weak gap before exam day.
          </p>
          <button
            type="button"
            class="btn p-btn"
            :disabled="wrongCount === 0"
            @click="startExam('wrong')"
          >
            {{ wrongCount > 0 ? `Drill ${Math.min(6, wrongCount)} Wrong-Book Problems →` : "No Wrong-Book items yet" }}
          </button>
        </article>
      </div>

      <!-- Readiness Card Studio (Always accessible) -->
      <section class="card-studio surface-card">
        <div class="cs-left">
          <span class="pill pill-blue">Shareable Progress Card</span>
          <h3>Your Parabol IN2064 Readiness Card</h3>
          <p>
            Export a crisp, high-resolution readiness snapshot of your current progress across all 9
            TUM IN2064 modules — perfect for checking in with your Lerngruppe.
          </p>
          <div class="cs-stats">
            <div class="cs-stat">
              <span>Overall Mastery</span>
              <strong>{{ overallPct }}%</strong>
            </div>
            <div class="cs-stat">
              <span>Problems Reviewed</span>
              <strong>{{ reviewedTotal }} / {{ questions.length }}</strong>
            </div>
            <div class="cs-stat">
              <span>Weakest Module</span>
              <strong>{{ weakestModuleLabel }}</strong>
            </div>
          </div>
          <div class="cs-actions">
            <button type="button" class="btn btn-primary" @click="downloadReadinessCard(null)">
              Download Readiness Card (PNG)
            </button>
            <span v-if="cardToast" class="card-toast">{{ cardToast }}</span>
          </div>
        </div>
        <div class="cs-preview">
          <canvas ref="previewCanvas" width="600" height="315" class="card-canvas"></canvas>
        </div>
      </section>
    </div>

    <!-- =================================================================== -->
    <!-- STAGE 2: LIVE TIMED EXAM                                            -->
    <!-- =================================================================== -->
    <div v-else-if="phase === 'running'" class="sim-running">
      <div class="exam-bar surface-card">
        <div class="eb-left">
          <span class="eb-title">{{ paperTitle }}</span>
          <span class="eb-prog">Problem {{ curIdx + 1 }} / {{ paper.length }}</span>
        </div>

        <div class="eb-timer" :class="{ low: secondsLeft <= 300 }">
          <span class="timer-clock">{{ formattedTime }}</span>
          <button type="button" class="mini-btn" @click="paused = !paused">
            {{ paused ? "Resume" : "Pause" }}
          </button>
        </div>

        <div class="eb-actions">
          <button type="button" class="btn btn-ghost" @click="abortExam">Exit</button>
          <button type="button" class="btn btn-primary" @click="submitExam">
            Submit &amp; Grade
          </button>
        </div>
      </div>

      <!-- Problem Slot Pills -->
      <nav class="slot-nav" aria-label="Mock exam problem switcher">
        <button
          v-for="(q, idx) in paper"
          :key="q.id"
          type="button"
          class="slot-pill"
          :class="{
            active: idx === curIdx,
            answered: isAnswered(q),
          }"
          @click="curIdx = idx"
        >
          P{{ idx + 1 }}
        </button>
      </nav>

      <!-- Active Problem Sheet -->
      <article v-if="activeQ" class="exam-sheet surface-card">
        <div class="es-head">
          <span class="pill pill-blue">Problem {{ curIdx + 1 }} · {{ moduleName(activeQ.moduleId) }}</span>
          <span class="es-src">{{ activeQ.source }}</span>
          <span class="es-lock">Hints &amp; AI locked until submission</span>
        </div>

        <h2 class="es-title" v-html="activeQ.titleHtml"></h2>
        <div v-if="activeQ.figureId && figures[activeQ.figureId]" class="es-fig" v-html="figures[activeQ.figureId]"></div>
        <div class="es-prompt" v-html="activeQ.promptHtml"></div>

        <!-- All-or-Nothing Options (No feedback until submit) -->
        <div v-if="activeQ.kind === 'all-or-nothing' && activeQ.options" class="es-aon">
          <div class="es-sec-lbl">Select all true statements (TUM All-or-Nothing grading):</div>
          <label
            v-for="(opt, oi) in activeQ.options"
            :key="oi"
            class="es-opt"
            :class="{ selected: !!aonAns[activeQ.id]?.[oi] }"
          >
            <input
              type="checkbox"
              :checked="!!aonAns[activeQ.id]?.[oi]"
              @change="toggleExamOpt(activeQ.id, oi)"
            />
            <div v-html="opt.textHtml"></div>
          </label>
        </div>

        <!-- Numeric Inputs (No feedback until submit) -->
        <div v-if="activeQ.numericChecks && activeQ.numericChecks.length" class="es-num">
          <div class="es-sec-lbl">Enter final values (fractions or decimals):</div>
          <div class="es-num-grid">
            <div v-for="(nc, ni) in activeQ.numericChecks" :key="ni" class="es-num-row">
              <label>{{ nc.label }}</label>
              <input
                v-model="numAns[`${activeQ.id}:${ni}`]"
                type="text"
                class="es-input"
                :placeholder="nc.placeholder ?? 'Your answer'"
              />
            </div>
          </div>
        </div>

        <!-- Written Scratchpad -->
        <div class="es-scratch">
          <label class="es-sec-lbl">
            {{ activeQ.kind === "derivation" ? "Derivation scratchpad (or work on paper and compare your steps after submission):" : "Optional Working Notes:" }}
          </label>
          <textarea
            v-model="scratchAns[activeQ.id]"
            rows="4"
            class="es-textarea"
            placeholder="Outline your key steps, formula choices, or final expression…"
          ></textarea>
        </div>

        <div class="es-foot">
          <button type="button" class="btn" :disabled="curIdx === 0" @click="curIdx -= 1">
            ← Previous
          </button>
          <button
            v-if="curIdx + 1 < paper.length"
            type="button"
            class="btn btn-primary"
            @click="curIdx += 1"
          >
            Next Problem →
          </button>
          <button v-else type="button" class="btn btn-primary" @click="submitExam">
            Finish &amp; Grade Exam →
          </button>
        </div>
      </article>
    </div>

    <!-- =================================================================== -->
    <!-- STAGE 3: TUM GRADE REPORT & RUBRIC REVIEW                           -->
    <!-- =================================================================== -->
    <div v-else class="sim-results">
      <section class="grade-hero surface-card">
        <div class="gh-score">
          <span class="gh-lbl">Practice grade</span>
          <strong class="gh-grade" :class="ungradedCount ? '' : tumGradeInfo.pass ? 'pass' : 'fail'">
            {{ ungradedCount ? "—" : tumGradeInfo.grade }}
          </strong>
          <span class="gh-verdict">{{ ungradedCount ? "Finish self-checks below" : tumGradeInfo.label }}</span>
        </div>

        <div class="gh-meta">
          <h3>{{ paperTitle }} — Complete</h3>
          <p>Each problem counts for 6 practice points regardless of step labels.
            The grade uses a 45% practice cutoff and does not predict your TUM grade.</p>
          <div class="gh-stats">
            <div class="cs-stat">
              <span>Score</span>
              <strong v-if="ungradedCount">Pending</strong>
              <strong v-else>{{ totalEarned.toFixed(1) }} / {{ paper.length * 6 }} pts ({{ scorePct }}%)</strong>
            </div>
            <div class="cs-stat">
              <span>Time Used</span>
              <strong>{{ timeUsedLabel }}</strong>
            </div>
            <div class="cs-stat">
              <span>Needs Self-Check</span>
              <strong>{{ ungradedCount }} derivation{{ ungradedCount === 1 ? "" : "s" }}</strong>
            </div>
          </div>

          <div class="gh-actions">
            <button type="button" class="btn btn-primary" :disabled="!!ungradedCount" @click="syncResultsToStudyStore">
              {{ syncedDone ? "✓ Synced to Wrong Book & Progress" : "Save Missed to Wrong Book & Sync" }}
            </button>
            <button type="button" class="btn" :disabled="!!ungradedCount" @click="downloadReadinessCard(tumGradeInfo.grade)">
              Download Grade Card (PNG)
            </button>
            <button type="button" class="btn btn-ghost" @click="phase = 'setup'">
              New Mock Exam
            </button>
            <a
              v-if="supportUrl"
              :href="supportUrl"
              target="_blank"
              rel="noopener"
              class="btn btn-ghost doner-inline"
              @click="onSupportClick"
            >
              🥙 Buy me a Döner
            </a>
          </div>
        </div>
      </section>

      <p v-if="!ungradedCount">
        <a :href="pairsSampleUrl" target="_blank" rel="noopener noreferrer" @click="trackEvent('pairs_sample_open')">
          Try 3 free ML Pairs on ridge regression, hinge loss and mixture models ↗
        </a>
      </p>
      <!-- Per-Problem Grading Cards -->
      <div class="res-list">
        <article v-for="(q, idx) in paper" :key="q.id" class="res-card surface-card">
          <div class="res-head">
            <div class="res-badges">
              <span class="pill pill-blue">P{{ idx + 1 }} · {{ moduleName(q.moduleId) }}</span>
              <span class="es-src">{{ q.source }}</span>
              <span v-if="pending(q)" class="res-pts">Awaiting self-check</span>
              <span v-else class="res-pts" :class="scoreClass(problemScore(q))">
                {{ problemScore(q).toFixed(1) }} / 6.0 pts
              </span>
            </div>
            <button v-if="aiVisible" type="button" class="res-ai-btn" @click="askAiOnResult(q)">
              ✦ Ask AI about this problem
            </button>
          </div>

          <h3 class="res-title" v-html="q.titleHtml"></h3>

          <!-- Auto-graded summary -->
          <div v-if="q.kind === 'all-or-nothing' && q.options" class="auto-box">
            <div class="auto-lbl">
              All-or-Nothing Auto-Grade:
              <strong>{{ aonReviewSummary(q) }}</strong>
            </div>
            <ul class="aon-review-list">
              <li v-for="(opt, oi) in q.options" :key="oi" :class="optReviewCls(q.id, oi, opt.correct)">
                <span>{{ opt.correct ? "TRUE" : "FALSE" }} · {{ aonAns[q.id]?.[oi] ? "You selected" : "Unselected" }}</span>
                <div v-html="opt.textHtml"></div>
                <div class="aon-rev-why" v-html="opt.whyHtml"></div>
              </li>
            </ul>
          </div>

          <div v-else-if="q.numericChecks && q.numericChecks.length" class="auto-box">
            <div class="auto-lbl">Numeric Auto-Grade:</div>
            <ul class="num-rev-list">
              <li v-for="(nc, ni) in q.numericChecks" :key="ni">
                <strong>{{ nc.label }}:</strong>
                You entered <code>{{ (numAns[`${q.id}:${ni}`] || "").trim() || "—" }}</code> ·
                Expected <code>{{ nc.displayExpected }}</code>
                <span :class="numericIsCorrect(q.id, ni, nc) ? 'ok' : 'bad'">
                  {{ numericIsCorrect(q.id, ni, nc) ? " ✓" : " ✗" }}
                </span>
              </li>
            </ul>
          </div>

          <!-- Self-grade selector for derivation problems -->
          <div v-if="needsSelfGrade(q)" class="self-grade-bar">
            <span>Compare your derivation with the worked steps and choose a practice score:</span>
            <div class="sg-btns">
              <button
                v-for="opt in [
                  { v: 0, lbl: '0 pts (Missed)' },
                  { v: 2, lbl: '2 pts (Partial)' },
                  { v: 4, lbl: '4 pts (Mostly Right)' },
                  { v: 6, lbl: '6 pts (Full Credit)' },
                ]"
                :key="opt.v"
                type="button"
                class="sg-btn"
                :class="{ active: selfScores[q.id] === opt.v }"
                @click="selfScores[q.id] = opt.v; syncedDone = false"
              >
                {{ opt.lbl }}
              </button>
            </div>
          </div>

          <div v-if="scratchAns[q.id]?.trim()" class="your-work">
            <strong>Your working notes:</strong>
            <pre>{{ scratchAns[q.id] }}</pre>
          </div>

          <!-- Official Rubric Steps -->
          <details class="rubric-det" :open="needsSelfGrade(q) || problemScore(q) < 6">
            <summary>Worked Steps &amp; Common Traps</summary>
            <div class="rubric-steps">
              <div v-for="(st, si) in q.steps" :key="si" class="r-step">
                <div class="r-step-head">
                  <strong>{{ st.label }}</strong>
                  <span v-if="st.points" class="r-pts">{{ st.points }}</span>
                </div>
                <div v-if="st.figureId && figures[st.figureId]" class="es-fig" v-html="figures[st.figureId]"></div>
                <div v-html="st.contentHtml"></div>
              </div>
            </div>
            <div v-if="q.trapsHtml.length" class="r-traps">
              <strong>Watch Out (Common Traps):</strong>
              <ul>
                <li v-for="(tr, ti) in q.trapsHtml" :key="ti" v-html="tr"></li>
              </ul>
            </div>
          </details>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import type { NumericCheck, RenderedFormula, RenderedQuestion } from "../lib/types";
import { loadStore, saveStore, parseNumericInput, scoreAonOptions, emptyStore } from "../lib/sm2";
import { APP_CONFIG } from "../lib/config";
import { isAiTutorVisible } from "../lib/client/ai-preview";
import { pairsSampleUrl } from "../lib/paths";
import { trackEvent } from "../lib/client/analytics";

const supportUrl = APP_CONFIG.supportUrl;

export interface SimModuleInfo {
  id: string;
  number: string;
  shortTitle: string;
}

const props = defineProps<{
  questions: RenderedQuestion[];
  formulas: Record<string, RenderedFormula>;
  figures: Record<string, string>;
  modules: SimModuleInfo[];
}>();

const store = ref(emptyStore());
const aiVisible = ref(APP_CONFIG.aiTutorEnabled);

const phase = ref<"setup" | "running" | "results">("setup");
const currentMode = ref<"full" | "past" | "sprint" | "wrong">("full");
const paperTitle = ref("");
const paper = ref<RenderedQuestion[]>([]);
const curIdx = ref(0);
const totalSeconds = ref(120 * 60);
const secondsLeft = ref(120 * 60);
const paused = ref(false);
const syncedDone = ref(false);
const cardToast = ref("");
const previewCanvas = ref<HTMLCanvasElement | null>(null);

const aonAns = reactive<Record<string, Record<number, boolean>>>({});
const numAns = reactive<Record<string, string>>({});
const scratchAns = reactive<Record<string, string>>({});
const selfScores = reactive<Record<string, number>>({});

let timerHandle: number | undefined;

const syncStore = () => {
  store.value = loadStore();
  nextTick(() => renderCardCanvas(previewCanvas.value, null));
};

onMounted(() => {
  aiVisible.value = isAiTutorVisible();
  syncStore();
  window.addEventListener("ml-study-updated", syncStore);
});

onUnmounted(() => {
  window.removeEventListener("ml-study-updated", syncStore);
  if (timerHandle !== undefined) window.clearInterval(timerHandle);
});

watch(phase, (p) => {
  if (p === "setup") {
    nextTick(() => renderCardCanvas(previewCanvas.value, null));
  }
});

const wrongCount = computed(
  () => props.questions.filter((q) => !!store.value.wrongBook[q.id]).length
);
const reviewedTotal = computed(
  () => props.questions.filter((q) => !!store.value.reviewed[q.id]).length
);
const overallPct = computed(() =>
  props.questions.length ? Math.round((reviewedTotal.value / props.questions.length) * 100) : 0
);

const moduleProgressList = computed(() =>
  props.modules.map((m) => {
    const qs = props.questions.filter((q) => q.moduleId === m.id);
    const done = qs.filter((q) => !!store.value.reviewed[q.id]).length;
    const pct = qs.length ? Math.round((done / qs.length) * 100) : 0;
    return { ...m, total: qs.length, done, pct };
  })
);

const weakestModuleLabel = computed(() => {
  const sorted = [...moduleProgressList.value].sort((a, b) => a.pct - b.pct);
  const w = sorted[0];
  return w ? `${w.number} · ${w.shortTitle} (${w.pct}%)` : "—";
});

function moduleName(modId: string) {
  const m = props.modules.find((x) => x.id === modId);
  return m ? `${m.number} · ${m.shortTitle}` : modId;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clearAnswers() {
  for (const k of Object.keys(aonAns)) delete aonAns[k];
  for (const k of Object.keys(numAns)) delete numAns[k];
  for (const k of Object.keys(scratchAns)) delete scratchAns[k];
  for (const k of Object.keys(selfScores)) delete selfScores[k];
  syncedDone.value = false;
}

function startExam(mode: "full" | "past" | "sprint" | "wrong") {
  clearAnswers();
  currentMode.value = mode;
  let chosen: RenderedQuestion[] = [];

  if (mode === "full" || mode === "past") {
    for (const m of props.modules) {
      const pool = props.questions.filter((q) => q.moduleId === m.id);
      const preferred = mode === "past" ? pool.filter((q) => q.tier === "past-exam") : pool;
      const src = preferred.length ? preferred : pool;
      if (src.length) chosen.push(shuffle(src)[0]);
    }
    paperTitle.value = mode === "past" ? "Past-Exam Practice Mix (120 min)" : "IN2064 Practice Mix (120 min)";
    totalSeconds.value = 120 * 60;
  } else if (mode === "sprint") {
    const hardPool = props.questions.filter((q) => q.tier === "prediction" || q.difficulty === "hard");
    chosen = shuffle(hardPool).slice(0, 5);
    paperTitle.value = "Hard & Prediction Sprint (45 min)";
    totalSeconds.value = 45 * 60;
  } else {
    const wrongPool = props.questions.filter((q) => !!store.value.wrongBook[q.id]);
    chosen = shuffle(wrongPool).slice(0, 6);
    paperTitle.value = "Wrong-Book Rescue Drill (30 min)";
    totalSeconds.value = 30 * 60;
  }

  paper.value = chosen;
  curIdx.value = 0;
  secondsLeft.value = totalSeconds.value;
  paused.value = false;
  phase.value = "running";
  trackEvent("mock_exam_start", { mode });

  if (timerHandle !== undefined) window.clearInterval(timerHandle);
  timerHandle = window.setInterval(() => {
    if (phase.value !== "running" || paused.value) return;
    if (secondsLeft.value > 0) {
      secondsLeft.value -= 1;
    } else {
      submitExam();
    }
  }, 1000);
}

const activeQ = computed(() => paper.value[curIdx.value] ?? null);

const formattedTime = computed(() => {
  const s = secondsLeft.value;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
});

const timeUsedLabel = computed(() => {
  const used = Math.max(0, totalSeconds.value - secondsLeft.value);
  const m = Math.floor(used / 60);
  const sec = used % 60;
  return `${m}m ${String(sec).padStart(2, "0")}s`;
});

function toggleExamOpt(qid: string, oi: number) {
  if (!aonAns[qid]) aonAns[qid] = {};
  aonAns[qid][oi] = !aonAns[qid][oi];
}

function isAnswered(q: RenderedQuestion): boolean {
  if (q.kind === "all-or-nothing") {
    return Object.values(aonAns[q.id] ?? {}).some(Boolean);
  }
  if (q.numericChecks?.length) {
    return q.numericChecks.some((_, ni) => !!(numAns[`${q.id}:${ni}`] ?? "").trim());
  }
  return !!(scratchAns[q.id] ?? "").trim();
}

function abortExam() {
  if (!window.confirm("Exit this mock exam? Your current timer and unsaved answers will be discarded.")) return;
  if (timerHandle !== undefined) window.clearInterval(timerHandle);
  phase.value = "setup";
}

function submitExam() {
  if (timerHandle !== undefined) window.clearInterval(timerHandle);
  phase.value = "results";
  trackEvent("mock_exam_finish", {
    mode: currentMode.value,
    pending_checks: ungradedCount.value,
    ...(!ungradedCount.value && { score_pct: scorePct.value }),
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function onSupportClick() {
  trackEvent("support_click", { location: "simulator" });
}

function aonSummary(q: RenderedQuestion) {
  return scoreAonOptions(q.options, aonAns[q.id]);
}

function aonIsExact(q: RenderedQuestion): boolean {
  return aonSummary(q).exact;
}

function aonReviewSummary(q: RenderedQuestion): string {
  const s = aonSummary(q);
  const scaled = ((s.earned / s.total) * 6).toFixed(1);
  if (!s.grouped) {
    return s.exact ? "✓ Exact match (6.0 / 6)" : "✗ Missed exact match (0.0 / 6)";
  }
  const breakdown = s.parts.map((p) => `${p.group} ${p.exact ? "✓" : "✗"} (${p.earned}/${p.total})`).join(" · ");
  const mark = s.exact ? "✓" : s.earned > 0 ? "◐" : "✗";
  return `${mark} ${s.earned}/${s.total} exam pts (${scaled} / 6 scaled) — ${breakdown}`;
}

function numericIsCorrect(qid: string, ni: number, nc: NumericCheck): boolean {
  const val = parseNumericInput(numAns[`${qid}:${ni}`] ?? "");
  if (val === null) return false;
  return Math.abs(val - nc.expected) <= (nc.tolerance ?? 0.01);
}

function needsSelfGrade(q: RenderedQuestion): boolean {
  return q.kind === "derivation" && !(q.numericChecks && q.numericChecks.length);
}

function problemScore(q: RenderedQuestion): number {
  if (q.kind === "all-or-nothing" && q.options) {
    const s = aonSummary(q);
    return (s.earned / s.total) * 6;
  }
  if (q.numericChecks && q.numericChecks.length) {
    const right = q.numericChecks.filter((nc, ni) => numericIsCorrect(q.id, ni, nc)).length;
    return (right / q.numericChecks.length) * 6;
  }
  return selfScores[q.id] ?? 0;
}

function pending(q: RenderedQuestion) {
  return needsSelfGrade(q) && selfScores[q.id] === undefined;
}
const ungradedCount = computed(() => paper.value.filter(pending).length);

const totalEarned = computed(() =>
  paper.value.reduce((acc, q) => acc + problemScore(q), 0)
);

const scorePct = computed(() => {
  const maxPts = Math.max(1, paper.value.length * 6);
  return Math.round((totalEarned.value / maxPts) * 100);
});

const tumGradeInfo = computed(() => {
  const p = scorePct.value;
  if (p >= 90) return { grade: "1.0", label: "Sehr gut · Exam-Ready!", pass: true };
  if (p >= 85) return { grade: "1.3", label: "Sehr gut · Strong mastery", pass: true };
  if (p >= 80) return { grade: "1.7", label: "Gut · Solid grasp", pass: true };
  if (p >= 75) return { grade: "2.0", label: "Gut · Polish edge traps", pass: true };
  if (p >= 70) return { grade: "2.3", label: "Gut · Close weak modules", pass: true };
  if (p >= 65) return { grade: "2.7", label: "Befriedigend · Drill Wrong Book", pass: true };
  if (p >= 60) return { grade: "3.0", label: "Befriedigend", pass: true };
  if (p >= 55) return { grade: "3.3", label: "Befriedigend", pass: true };
  if (p >= 50) return { grade: "3.7", label: "Ausreichend · Close call", pass: true };
  if (p >= 45) return { grade: "4.0", label: "Ausreichend · Just passed", pass: true };
  return { grade: "5.0", label: "Nicht bestanden · Review traps & retry", pass: false };
});

function scoreClass(pts: number) {
  if (pts >= 5) return "ok";
  if (pts >= 2.5) return "mid";
  return "bad";
}

function optReviewCls(qid: string, oi: number, correct: boolean) {
  const sel = !!aonAns[qid]?.[oi];
  if (sel && correct) return "rev-ok";
  if (sel && !correct) return "rev-bad";
  if (!sel && correct) return "rev-miss";
  return "";
}

function syncResultsToStudyStore() {
  const s = loadStore();
  for (const q of paper.value) {
    const pts = problemScore(q);
    if (pts >= 4) {
      s.reviewed[q.id] = Date.now();
      delete s.wrongBook[q.id];
    } else {
      s.wrongBook[q.id] = true;
    }
  }
  saveStore(s);
  store.value = s;
  syncedDone.value = true;
}

function askAiOnResult(q: RenderedQuestion) {
  const linkedFormulas = q.formulaRefs
    .map((fid) => props.formulas[fid])
    .filter((f): f is RenderedFormula => !!f)
    .map((f) => ({
      id: f.id,
      title: f.title,
      latex: f.latex,
      intuition: f.intuition,
      watchOut: f.watchOut,
      source: f.source,
    }));

  const attempt = [
    pending(q) ? "No self-check yet." : `Practice score: ${problemScore(q).toFixed(1)} / 6.0 pts.`,
    scratchAns[q.id]?.trim() ? `Student scratchpad:\n${scratchAns[q.id].trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  window.dispatchEvent(
    new CustomEvent("parabol-ask-question", {
      detail: {
        question: { ...q.raw, studentAttempt: attempt },
        linkedFormulas,
      },
    })
  );
}

// ---- Canvas Generator for Shareable Parabol Readiness PNG (1200x630 retina) ----
function renderCardCanvas(canvas: HTMLCanvasElement | null, mockGrade: string | null) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const scale = W / 600;
  ctx.save();
  ctx.scale(scale, scale);

  // Warm Anthropic-paper background
  ctx.fillStyle = "#faf9f5";
  ctx.fillRect(0, 0, 600, 315);

  // Subtle top TUM Blue architectural bar
  const barGrad = ctx.createLinearGradient(0, 0, 600, 0);
  barGrad.addColorStop(0, "#3070b3");
  barGrad.addColorStop(1, "#1a4578");
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, 600, 7);

  // Subtle outer frame
  ctx.strokeStyle = "rgba(20,20,19,0.09)";
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 599, 314);

  // Draw Parabol emblem (top-left)
  const drawParabolBadge = (x: number, y: number, sz: number) => {
    const r = sz * 0.265;
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createLinearGradient(0, 0, sz, sz);
    g.addColorStop(0, "#3070b3");
    g.addColorStop(1, "#1a4578");
    ctx.beginPath();
    ctx.roundRect(0, 0, sz, sz, r);
    ctx.fillStyle = g;
    ctx.fill();

    const k = sz / 32;
    ctx.strokeStyle = "rgba(255,255,255,0.34)";
    ctx.lineWidth = 1.25 * k;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(9.5 * k, 22.8 * k);
    ctx.lineTo(22.5 * k, 22.8 * k);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.48)";
    ctx.lineWidth = 1.65 * k;
    ctx.beginPath();
    ctx.moveTo(11 * k, 7.5 * k);
    ctx.quadraticCurveTo(16 * k, 25.5 * k, 21 * k, 7.5 * k);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.45 * k;
    ctx.beginPath();
    ctx.moveTo(6.5 * k, 7.5 * k);
    ctx.quadraticCurveTo(16 * k, 38.1 * k, 25.5 * k, 7.5 * k);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(16 * k, 22.8 * k, 2.2 * k, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawParabolBadge(30, 28, 30);

  // Header typography
  ctx.fillStyle = "#141413";
  ctx.font = "600 17px Inter, system-ui, sans-serif";
  ctx.fillText("Parabol", 70, 48);

  ctx.fillStyle = "#3070b3";
  ctx.font = "600 11px 'JetBrains Mono', monospace";
  ctx.fillText("TUM GARCHING · IN2064 MACHINE LEARNING", 142, 47);

  // Main headline metric
  ctx.fillStyle = "#141413";
  ctx.font = "500 32px Georgia, serif";
  if (mockGrade) {
    ctx.fillText(`Practice grade: ${mockGrade}`, 30, 108);
  } else {
    ctx.fillText(`Exam Readiness: ${overallPct.value}%`, 30, 108);
  }

  ctx.fillStyle = "#52514d";
  ctx.font = "400 13px Inter, system-ui, sans-serif";
  const sub = mockGrade
    ? `${paperTitle.value} · ${scorePct.value}% score (${totalEarned.value.toFixed(1)}/${paper.value.length * 6} pts)`
    : `${reviewedTotal.value} / ${props.questions.length} past-exam & textbook problems mastered · ${wrongCount.value} in Wrong Book`;
  ctx.fillText(sub, 30, 132);

  // 9-module mini progress bars
  const mods = moduleProgressList.value;
  const startY = 160;
  const colW = 172;
  mods.slice(0, 9).forEach((m, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 30 + col * (colW + 12);
    const y = startY + row * 38;

    ctx.fillStyle = "#141413";
    ctx.font = "600 10.5px 'JetBrains Mono', monospace";
    ctx.fillText(`${m.number} ${m.shortTitle.slice(0, 14)}`, x, y);

    ctx.fillStyle = "#6e6d68";
    ctx.font = "500 10px 'JetBrains Mono', monospace";
    ctx.fillText(`${m.pct}%`, x + colW - 26, y);

    ctx.fillStyle = "#ebe9e2";
    ctx.beginPath();
    ctx.roundRect(x, y + 7, colW, 6, 3);
    ctx.fill();

    ctx.fillStyle = m.pct >= 70 ? "#059669" : m.pct > 0 ? "#3070b3" : "#d5d3cb";
    ctx.beginPath();
    ctx.roundRect(x, y + 7, Math.max(4, (colW * m.pct) / 100), 6, 3);
    ctx.fill();
  });

  // Footer
  ctx.fillStyle = "#8a8984";
  ctx.font = "500 10.5px 'JetBrains Mono', monospace";
  ctx.fillText("parabol-tum.github.io/in2064  ·  Understand the geometry. Master the exam.", 30, 294);

  ctx.restore();
}

function downloadReadinessCard(mockGrade: string | null) {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 630;
  renderCardCanvas(c, mockGrade);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = mockGrade
    ? `parabol-in2064-mock-grade-${mockGrade}.png`
    : `parabol-in2064-readiness-${overallPct.value}pct.png`;
  a.click();
  cardToast.value = "Saved PNG card!";
  window.setTimeout(() => {
    cardToast.value = "";
  }, 2400);
}
</script>

<style scoped>
.sim-root {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
@media (max-width: 740px) {
  .preset-grid {
    grid-template-columns: 1fr;
  }
}

.preset-card {
  padding: 1.35rem 1.45rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.p-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.p-tag {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ink-muted);
  font-weight: 600;
}
.preset-card h3 {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.3rem;
  font-weight: 500;
}
.preset-card p {
  margin: 0;
  font-size: 0.87rem;
  color: var(--ink-secondary);
  line-height: 1.58;
  flex: 1;
}
.p-btn {
  align-self: flex-start;
  margin-top: 0.35rem;
}

/* Readiness Card Studio */
.card-studio {
  margin-top: 1.4rem;
  padding: 1.45rem 1.55rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(260px, 420px);
  gap: 1.5rem;
  align-items: center;
}
@media (max-width: 860px) {
  .card-studio {
    grid-template-columns: 1fr;
  }
}
.cs-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
}
.cs-left h3 {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.4rem;
  font-weight: 500;
}
.cs-left p {
  margin: 0;
  font-size: 0.87rem;
  color: var(--ink-secondary);
  line-height: 1.55;
}
.cs-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.cs-stat {
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.45rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}
.cs-stat span {
  font-size: 0.69rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
  font-weight: 600;
}
.cs-stat strong {
  font-family: var(--font-mono);
  font-size: 0.86rem;
  color: var(--ink-primary);
}
.cs-actions {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-top: 0.2rem;
}
.card-toast {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--accent-emerald);
}
.card-canvas {
  width: 100%;
  height: auto;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-sm);
  display: block;
}

/* Live Exam Bar */
.exam-bar {
  position: sticky;
  top: 66px;
  z-index: 30;
  padding: 0.85rem 1.15rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
}
.eb-left {
  display: flex;
  flex-direction: column;
}
.eb-title {
  font-weight: 600;
  font-size: 0.9rem;
}
.eb-prog {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--ink-muted);
}
.eb-timer {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.eb-timer.low {
  background: var(--accent-rose-soft);
  color: var(--accent-rose);
}
.timer-clock {
  font-family: var(--font-mono);
  font-size: 0.98rem;
  font-weight: 700;
}
.mini-btn {
  border: 1px solid currentColor;
  background: transparent;
  color: inherit;
  border-radius: 999px;
  padding: 0.12rem 0.5rem;
  font-size: 0.7rem;
  font-weight: 600;
}
.eb-actions {
  display: flex;
  gap: 0.45rem;
}

.slot-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.slot-pill {
  padding: 0.36rem 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-secondary);
}
.slot-pill.answered {
  border-color: #10b981;
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
}
.slot-pill.active {
  background: var(--tum-blue);
  border-color: var(--tum-blue);
  color: #ffffff;
}

.exam-sheet {
  padding: 1.5rem 1.65rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.es-head {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}
.es-src {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--ink-muted);
}
.es-lock {
  margin-left: auto;
  font-size: 0.74rem;
  color: var(--ink-muted);
}
.es-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.4rem;
  font-weight: 500;
}
.es-fig {
  display: flex;
  justify-content: center;
  padding: 0.55rem;
  background: var(--bg-page);
  border-radius: 10px;
}
.es-fig :deep(svg) {
  max-width: 420px;
  width: 100%;
  height: auto;
}
.es-sec-lbl {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-secondary);
  margin-bottom: 0.45rem;
}
.es-aon {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.es-opt {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.7rem 0.85rem;
  border-radius: 10px;
  border: 1.5px solid var(--border-subtle);
  background: var(--bg-page);
  cursor: pointer;
}
.es-opt.selected {
  border-color: var(--tum-blue);
  background: var(--tum-blue-soft);
}
.es-num-grid {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.es-num-row {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.84rem;
}
.es-input,
.es-textarea {
  width: 100%;
  padding: 0.55rem 0.75rem;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  font-family: var(--font-sans);
  font-size: 0.88rem;
  color: var(--ink-primary);
}
.es-foot {
  display: flex;
  justify-content: space-between;
  padding-top: 0.6rem;
  border-top: 1px solid var(--border-subtle);
}

/* Results */
.grade-hero {
  padding: 1.5rem 1.65rem;
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 1.5rem;
  align-items: center;
}
@media (max-width: 680px) {
  .grade-hero {
    grid-template-columns: 1fr;
  }
}
.gh-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 1rem;
  border-radius: 14px;
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
}
.gh-lbl {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-muted);
  font-weight: 600;
}
.gh-grade {
  font-family: var(--font-serif);
  font-size: 3rem;
  line-height: 1.1;
  margin: 0.2rem 0;
}
.gh-grade.pass {
  color: var(--tum-blue);
}
.gh-grade.fail {
  color: var(--accent-rose);
}
.gh-verdict {
  font-size: 0.76rem;
  color: var(--ink-secondary);
}
.gh-meta {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.gh-meta h3 {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.45rem;
  font-weight: 500;
}
.gh-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
.gh-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.res-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.res-card {
  padding: 1.25rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.res-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.res-badges {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.res-pts {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
}
.res-pts.ok {
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
}
.res-pts.mid {
  background: var(--accent-amber-soft);
  color: var(--accent-amber);
}
.res-pts.bad {
  background: var(--accent-rose-soft);
  color: var(--accent-rose);
}
.res-ai-btn {
  padding: 0.28rem 0.68rem;
  border-radius: 999px;
  border: 1px solid rgba(48, 112, 179, 0.35);
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
  font-size: 0.75rem;
  font-weight: 600;
}
.res-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 600;
}
.auto-box {
  background: var(--bg-page);
  border-radius: 10px;
  padding: 0.85rem 1rem;
  font-size: 0.85rem;
}
.auto-lbl {
  margin-bottom: 0.45rem;
}
.aon-review-list,
.num-rev-list {
  margin: 0;
  padding-left: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.aon-review-list li {
  list-style: none;
  margin-left: -1.1rem;
  padding: 0.5rem 0.7rem;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
}
.aon-review-list li.rev-ok {
  border-color: #10b981;
  background: var(--accent-emerald-soft);
}
.aon-review-list li.rev-bad {
  border-color: #f43f5e;
  background: var(--accent-rose-soft);
}
.aon-review-list li.rev-miss {
  border-color: #f59e0b;
  background: var(--accent-amber-soft);
}
.aon-rev-why {
  margin-top: 0.25rem;
  font-size: 0.8rem;
  color: var(--ink-secondary);
}
.ok {
  color: var(--accent-emerald);
  font-weight: 700;
}
.bad {
  color: var(--accent-rose);
  font-weight: 700;
}

.self-grade-bar {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.75rem 0.9rem;
  border-radius: 10px;
  background: var(--tum-blue-soft);
  font-size: 0.82rem;
  color: var(--tum-blue-dark);
}
.sg-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.sg-btn {
  padding: 0.32rem 0.7rem;
  border-radius: 8px;
  border: 1px solid rgba(48, 112, 179, 0.35);
  background: #ffffff;
  color: var(--ink-primary);
  font-size: 0.78rem;
  font-weight: 600;
}
.sg-btn.active {
  background: var(--tum-blue);
  border-color: var(--tum-blue);
  color: #ffffff;
}

.your-work {
  font-size: 0.82rem;
  color: var(--ink-secondary);
}
.your-work pre {
  margin: 0.3rem 0 0;
  white-space: pre-wrap;
  background: var(--bg-page);
  padding: 0.65rem 0.8rem;
  border-radius: 8px;
  font-family: var(--font-sans);
}

.rubric-det {
  border-top: 1px solid var(--border-subtle);
  padding-top: 0.65rem;
  font-size: 0.86rem;
}
.rubric-det summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--tum-blue-dark);
}
.rubric-steps {
  margin-top: 0.7rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.r-step {
  border-left: 3px solid var(--tum-blue);
  padding-left: 0.85rem;
}
.r-step-head {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.84rem;
  margin-bottom: 0.2rem;
}
.r-pts {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--tum-blue);
  font-weight: 700;
}
.r-traps {
  margin-top: 0.75rem;
  background: var(--accent-rose-soft);
  padding: 0.65rem 0.9rem;
  border-radius: 9px;
  font-size: 0.83rem;
}
.r-traps ul {
  margin: 0.3rem 0 0;
  padding-left: 1.15rem;
}
</style>
