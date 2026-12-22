<template>
  <div class="roadmap-wrap">
    <div class="roadmap-toolbar">
      <div class="rm-filters">
        <button type="button" class="rm-pill" :class="{ active: filter === 'all' }" @click="filter = 'all'">
          All 10 Modules
        </button>
        <button type="button" class="rm-pill" :class="{ active: filter === 'foundation' }" @click="filter = 'foundation'">
          Foundation
        </button>
        <button type="button" class="rm-pill" :class="{ active: filter === 'core' }" @click="filter = 'core'">
          Core Theory
        </button>
        <button type="button" class="rm-pill" :class="{ active: filter === 'advanced' }" @click="filter = 'advanced'">
          Advanced
        </button>
      </div>
      <div class="rm-legend">
        <span>All 10 modules ready</span>
      </div>
    </div>

    <div class="rm-layout">
      <!-- Left: Connected Dependency Track -->
      <div class="rm-track">
        <div
          v-for="mod in filteredModules"
          :key="mod.id"
          role="button"
          tabindex="0"
          class="rm-node"
          :class="{
            selected: selected.id === mod.id,
            ready: mod.status === 'ready',
            upcoming: mod.status === 'upcoming',
          }"
          @click="selectedId = mod.id"
          @keydown.enter.prevent="selectedId = mod.id"
          @keydown.space.prevent="selectedId = mod.id"
        >
          <div class="rm-node-num">{{ mod.number }}</div>
          <div class="rm-node-main">
            <div class="rm-node-top">
              <span class="rm-code">{{ mod.code }}</span>
              <span class="rm-diff" :class="`diff-${mod.difficulty}`">{{ mod.difficulty }}</span>
            </div>
            <h3 class="rm-node-title" :data-zh="zhKey(mod.title)">{{ mod.title }}</h3>
            <div class="rm-node-meta">
              <span class="rm-slot-pill">{{ mod.examSlot }}</span>
              <span>·</span>
              <span>{{ mod.examFrequency }}</span>
              <span v-if="statsByModule[mod.id]">
                · {{ statsByModule[mod.id].mustKnowFormulas.length }} must-know formulas · {{ statsByModule[mod.id].pastExams > 0 ? `${statsByModule[mod.id].pastExams} past exams` : `${statsByModule[mod.id].questions} exercises` }}
              </span>
              <span v-if="reviewedCount(mod.id) > 0" class="rm-prog-tag">
                · ✓ {{ reviewedCount(mod.id) }}/{{ statsByModule[mod.id]?.questions ?? 0 }}
              </span>
            </div>
          </div>
          <a
            v-if="mod.status === 'ready' && moduleHref(mod)"
            :href="moduleHref(mod)"
            class="rm-go-link"
            :aria-label="`Open Module ${mod.number}: ${mod.title}`"
            @click.stop
          >
            Open →
          </a>
          <span v-else class="rm-arrow" aria-hidden="true">→</span>
        </div>
      </div>

      <!-- Right: Sticky Module Inspector (labuladong-style node detail panel) -->
      <aside class="rm-inspector surface-card">
        <div class="insp-top">
          <span class="pill pill-blue">{{ selected.code }} · {{ selected.examSlot }}</span>
          <span v-if="selected.status === 'ready'" class="pill pill-emerald">Ready to Study</span>
          <span v-else class="pill pill-neutral">Roadmap Planned</span>
        </div>

        <h2 class="insp-title" :data-zh="zhKey(selected.title)">{{ selected.number }}. {{ selected.title }}</h2>
        <p class="insp-summary" :data-zh="zhKey(selected.summary)">{{ selected.summary }}</p>

        <!-- 1. Exam Focus & Linked Past Papers -->
        <div class="insp-block">
          <div class="insp-lbl insp-lbl-accent">★ Exam Focus &amp; High-Yield Question Types</div>
          <ul class="pattern-list">
            <li v-for="(pt, idx) in selected.keyPatterns" :key="`${selected.id}-kp-${idx}`" :data-zh="zhKey(pt)">{{ pt }}</li>
          </ul>
          <div v-if="statsByModule[selected.id]?.pastExamLinks?.length" class="exam-chips">
            <span class="exam-chips-lbl">Past papers:</span>
            <a
              v-for="ex in statsByModule[selected.id].pastExamLinks"
              :key="ex.id"
              :href="ex.href"
              class="exam-chip"
            >
              {{ ex.label }}
            </a>
          </div>
        </div>

        <!-- 2. Must-Know Exam Formulas (with KaTeX) -->
        <div v-if="statsByModule[selected.id]?.mustKnowFormulas?.length" class="insp-block">
          <div class="insp-lbl insp-lbl-accent">∑ Must-Know Exam Formulas</div>
          <div class="mk-formula-list">
            <a
              v-for="f in statsByModule[selected.id].mustKnowFormulas"
              :key="f.id"
              :href="f.href"
              class="mk-formula-card"
            >
              <div class="mk-f-head">
                <span class="mk-f-id">{{ f.id }}</span>
                <strong class="mk-f-title" :data-zh="zhKey(f.title)">{{ f.title }}</strong>
                <span class="mk-f-freq">
                  {{ f.pastExamCount > 0 ? `${f.pastExamCount} past exam${f.pastExamCount > 1 ? 's' : ''}` : `${f.totalCount} problems` }}
                </span>
              </div>
              <div class="mk-f-math" v-html="f.latexHtml"></div>
              <div class="mk-f-int" v-html="f.intuitionHtml"></div>
            </a>
          </div>
        </div>

        <!-- 3. Core Conceptual Understanding -->
        <div v-if="selected.coreConcepts?.length" class="insp-block">
          <div class="insp-lbl insp-lbl-accent">◎ Core Concepts to Understand</div>
          <div class="concept-list">
            <div v-for="(c, idx) in selected.coreConcepts" :key="`${selected.id}-cc-${idx}`" class="concept-card">
              <div class="concept-title" :data-zh="zhKey(c.concept)">{{ c.concept }}</div>
              <p class="concept-why" :data-zh="zhKey(c.whyItMatters)">{{ c.whyItMatters }}</p>
            </div>
          </div>
        </div>

        <div v-if="selected.prerequisites.length" class="insp-block">
          <div class="insp-lbl">Prerequisites</div>
          <div class="prereq-row">
            <button
              v-for="pid in selected.prerequisites"
              :key="pid"
              type="button"
              class="prereq-chip"
              @click="selectedId = pid"
            >
              ↳ {{ moduleNameById(pid) }}
            </button>
          </div>
        </div>

        <div v-if="selected.visualLabs.length" class="insp-block">
          <div class="insp-lbl">Interactive Visual Labs</div>
          <div class="lab-tags">
            <span v-for="(lab, idx) in selected.visualLabs" :key="idx" class="lab-tag">
              {{ lab }}
            </span>
          </div>
        </div>

        <div class="insp-block">
          <div class="insp-lbl">Official Reading Material</div>
          <ul class="reading-list">
            <li v-for="(r, idx) in selected.readingMaterials" :key="idx">
              <span class="role-tag" :class="r.role === 'Main' ? 'main' : 'extra'">{{ r.role }}</span>
              <strong>{{ r.book }}</strong> — <span>{{ r.chapters }}</span>
            </li>
          </ul>
        </div>

        <div class="insp-cta">
          <a v-if="selected.status === 'ready' && moduleHref(selected)" :href="moduleHref(selected)" class="btn btn-primary cta-full">
            Open Module {{ selected.number }}: {{ selected.visualLabs.length ? 'Lecture, Labs' : 'Lecture' }} &amp; {{ statsByModule[selected.id]?.questions ?? '' }} Problems →
          </a>
          <div v-else class="soon-banner">
            <strong>Math Foundation Refresher:</strong> Matrix calculus and probability identities are embedded directly inside Modules 01–09 and the Formula Cheat Sheet.
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import type { RoadmapModule } from "../lib/types";
import { loadStore, emptyStore } from "../lib/sm2";
import { zhKey } from "../lib/i18n";

export interface RoadmapFormulaItem {
  id: string;
  title: string;
  latexHtml: string;
  intuitionHtml: string;
  pastExamCount: number;
  totalCount: number;
  essential: boolean;
  href: string;
}

export interface RoadmapExamLink {
  id: string;
  label: string;
  href: string;
}

export interface ModuleStat {
  questions: number;
  pastExams: number;
  labs: number;
  questionIds: string[];
  href: string;
  mustKnowFormulas: RoadmapFormulaItem[];
  pastExamLinks: RoadmapExamLink[];
}

const props = defineProps<{
  modules: RoadmapModule[];
  statsByModule: Record<string, ModuleStat>;
}>();

const filter = ref<"all" | "foundation" | "core" | "advanced">("all");
const selectedId = ref("ch01-knn-dt");
const store = ref(emptyStore());

const sync = () => {
  store.value = loadStore();
};

onMounted(() => {
  sync();
  window.addEventListener("ml-study-updated", sync);
});
onUnmounted(() => window.removeEventListener("ml-study-updated", sync));

const filteredModules = computed(() =>
  filter.value === "all"
    ? props.modules
    : props.modules.filter((m) => m.difficulty === filter.value)
);

watch(filteredModules, (list) => {
  if (list.length > 0 && !list.some((m) => m.id === selectedId.value)) {
    selectedId.value = list[0].id;
  }
});

const selected = computed(
  () => props.modules.find((m) => m.id === selectedId.value) ?? props.modules[0]
);

function moduleNameById(id: string) {
  const m = props.modules.find((x) => x.id === id);
  return m ? `${m.number} · ${m.shortTitle}` : id;
}

function moduleHref(mod: RoadmapModule) {
  return props.statsByModule[mod.id]?.href ?? "";
}

function reviewedCount(modId: string) {
  const ids = props.statsByModule[modId]?.questionIds ?? [];
  return ids.filter((id) => !!store.value.reviewed[id]).length;
}
</script>

<style scoped>
.roadmap-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 1.1rem;
}

.rm-filters {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.rm-pill {
  padding: 0.36rem 0.8rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition: background-color 150ms var(--ease-out), border-color 150ms var(--ease-out), color 150ms var(--ease-out), transform 120ms var(--ease-out);
}
.rm-pill:active {
  transform: scale(0.96);
}
.rm-pill.active {
  background: var(--ink-primary);
  border-color: var(--ink-primary);
  color: #ffffff;
}

.rm-legend {
  display: flex;
  gap: 0.9rem;
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.rm-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(300px, 0.95fr);
  gap: 1.4rem;
  align-items: start;
}
@media (max-width: 900px) {
  .rm-layout {
    grid-template-columns: 1fr;
  }
}

.rm-track {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  position: relative;
}

.rm-node {
  display: grid;
  grid-template-columns: 42px 1fr auto;
  align-items: center;
  gap: 0.85rem;
  padding: 0.9rem 1rem;
  border-radius: 13px;
  border: 1.5px solid var(--border-subtle);
  background: var(--bg-surface);
  cursor: pointer;
  transition:
    border-color 160ms var(--ease-out),
    background-color 160ms var(--ease-out),
    box-shadow 160ms var(--ease-out),
    transform 140ms var(--ease-out);
}
.rm-node:active {
  transform: scale(0.99);
}
.rm-node.ready {
  border-color: var(--border-strong);
}
.rm-node.selected {
  border-color: var(--tum-blue);
  background: var(--bg-surface);
  box-shadow: 0 0 0 3px var(--tum-blue-ring);
}
@media (hover: hover) and (pointer: fine) {
  .rm-node:hover:not(.selected) {
    border-color: var(--ink-muted);
    box-shadow: var(--shadow-xs);
  }
}

.rm-node-num {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 0.82rem;
  background: var(--bg-subtle);
  color: var(--ink-muted);
}
.rm-node.ready .rm-node-num {
  background: var(--ink-primary);
  color: #ffffff;
}

.rm-node-top {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  margin-bottom: 0.2rem;
}
.rm-code {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ink-muted);
  font-weight: 600;
}
.rm-diff {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
}
.diff-foundation {
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
}
.diff-core {
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.diff-advanced {
  background: var(--accent-violet-soft);
  color: var(--accent-violet);
}
.rm-prog-tag {
  color: var(--accent-emerald);
  font-weight: 600;
}
.rm-slot-pill {
  color: var(--tum-blue-dark);
  font-weight: 600;
}

.insp-lbl-accent {
  color: var(--tum-blue-dark) !important;
}

.exam-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.55rem;
}
.exam-chips-lbl {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--ink-muted);
}
.exam-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition: border-color 140ms var(--ease-out), color 140ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .exam-chip:hover {
    border-color: var(--tum-blue);
    color: var(--tum-blue-dark);
  }
}

.mk-formula-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.mk-formula-card {
  display: block;
  padding: 0.68rem 0.82rem;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-page);
  color: inherit;
  transition: border-color 150ms var(--ease-out), background-color 150ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .mk-formula-card:hover {
    border-color: var(--tum-blue);
    background: var(--bg-surface);
  }
}
.mk-f-head {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  flex-wrap: wrap;
}
.mk-f-id {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--tum-blue);
}
.mk-f-title {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink-primary);
}
.mk-f-freq {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 0.1rem 0.44rem;
  border-radius: 999px;
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.mk-f-math {
  overflow-x: auto;
  padding: 0.35rem 0 0.25rem;
  font-size: 0.88rem;
}
.mk-f-int {
  font-size: 0.78rem;
  color: var(--ink-secondary);
  line-height: 1.5;
}

.concept-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.concept-card {
  padding: 0.65rem 0.8rem;
  border-radius: 10px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
}
.concept-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--ink-primary);
  line-height: 1.35;
}
.concept-why {
  margin: 0.25rem 0 0;
  font-size: 0.79rem;
  color: var(--ink-secondary);
  line-height: 1.55;
}

.rm-go-link {
  display: inline-flex;
  align-items: center;
  padding: 0.32rem 0.68rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--tum-blue-dark);
  background: var(--tum-blue-soft);
  white-space: nowrap;
  transition: background-color 150ms var(--ease-out), color 150ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .rm-go-link:hover {
    background: var(--tum-blue);
    color: #ffffff;
  }
}

.rm-node-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--ink-primary);
  line-height: 1.3;
}
.rm-node-meta {
  margin-top: 0.25rem;
  font-size: 0.77rem;
  color: var(--ink-muted);
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.rm-arrow {
  color: var(--ink-muted);
  font-weight: 700;
}
.rm-node.selected .rm-arrow {
  color: var(--tum-blue-dark);
}

/* Sticky Inspector */
.rm-inspector {
  position: sticky;
  top: 76px;
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.insp-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.insp-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.45rem;
  line-height: 1.2;
  color: var(--ink-primary);
}
.insp-summary {
  margin: 0;
  font-size: 0.89rem;
  color: var(--ink-secondary);
  line-height: 1.6;
}
.insp-block {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}
.insp-lbl {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-muted);
}

.prereq-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.prereq-chip {
  padding: 0.25rem 0.6rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--ink-secondary);
}

.reading-list,
.pattern-list {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.83rem;
  color: var(--ink-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.reading-list {
  list-style: none;
  padding-left: 0;
}
.role-tag {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.08rem 0.38rem;
  border-radius: 4px;
  margin-right: 0.4rem;
}
.role-tag.main {
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.role-tag.extra {
  background: var(--bg-subtle);
  color: var(--ink-muted);
}

.lab-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.lab-tag {
  font-size: 0.78rem;
  font-weight: 600;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  padding: 0.28rem 0.6rem;
  border-radius: 8px;
  color: var(--ink-primary);
}

.cta-full {
  width: 100%;
  padding: 0.72rem 1rem;
  font-size: 0.9rem;
}

.soon-banner {
  background: var(--bg-subtle);
  border: 1px dashed var(--border-strong);
  border-radius: 10px;
  padding: 0.8rem 0.95rem;
  font-size: 0.82rem;
  color: var(--ink-secondary);
  line-height: 1.5;
}
</style>
