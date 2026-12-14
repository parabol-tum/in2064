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
        <span><i class="dot dot-live"></i> Interactive Live</span>
        <span><i class="dot dot-soon"></i> Planned Syllabus</span>
      </div>
    </div>

    <div class="rm-layout">
      <!-- Left: Connected Dependency Track -->
      <div class="rm-track">
        <div
          v-for="mod in filteredModules"
          :key="mod.id"
          class="rm-node"
          :class="{
            selected: selected.id === mod.id,
            ready: mod.status === 'ready',
            upcoming: mod.status === 'upcoming',
          }"
          @click="selectedId = mod.id"
        >
          <div class="rm-node-num">{{ mod.number }}</div>
          <div class="rm-node-main">
            <div class="rm-node-top">
              <span class="rm-code">{{ mod.code }}</span>
              <span class="rm-diff" :class="`diff-${mod.difficulty}`">{{ mod.difficulty }}</span>
              <span v-if="mod.status === 'ready'" class="rm-live-tag">● LIVE</span>
            </div>
            <h3 class="rm-node-title">{{ mod.title }}</h3>
            <div class="rm-node-meta">
              <span>{{ mod.examSlot }}</span>
              <span>·</span>
              <span>{{ mod.examFrequency }}</span>
              <span v-if="mod.status === 'ready'">· {{ ch01Stats.questions }} problems · {{ ch01Stats.labs }} visual labs</span>
            </div>
          </div>
          <div class="rm-arrow">→</div>
        </div>
      </div>

      <!-- Right: Sticky Module Inspector (labuladong-style node detail panel) -->
      <aside class="rm-inspector surface-card">
        <div class="insp-top">
          <span class="pill pill-blue">{{ selected.code }} · {{ selected.examSlot }}</span>
          <span v-if="selected.status === 'ready'" class="pill pill-emerald">Ready to Study</span>
          <span v-else class="pill pill-neutral">Roadmap Planned</span>
        </div>

        <h2 class="insp-title">{{ selected.number }}. {{ selected.title }}</h2>
        <p class="insp-summary">{{ selected.summary }}</p>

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

        <div class="insp-block">
          <div class="insp-lbl">Official Reading Material (Source of Exam Adaptations)</div>
          <ul class="reading-list">
            <li v-for="(r, idx) in selected.readingMaterials" :key="idx">
              <span class="role-tag" :class="r.role === 'Main' ? 'main' : 'extra'">{{ r.role }}</span>
              <strong>{{ r.book }}</strong> — <span>{{ r.chapters }}</span>
            </li>
          </ul>
        </div>

        <div class="insp-block">
          <div class="insp-lbl">Interactive Visual Labs</div>
          <div class="lab-tags">
            <span v-for="(lab, idx) in selected.visualLabs" :key="idx" class="lab-tag">
              {{ lab }}
            </span>
          </div>
        </div>

        <div class="insp-block">
          <div class="insp-lbl">High-Yield Exam Patterns</div>
          <ul class="pattern-list">
            <li v-for="(pt, idx) in selected.keyPatterns" :key="idx">{{ pt }}</li>
          </ul>
        </div>

        <div class="insp-cta">
          <a v-if="selected.status === 'ready'" :href="ch01Href" class="btn btn-primary cta-full">
            Start Module 01: Lecture, Labs &amp; 14 Exam Problems →
          </a>
          <div v-else class="soon-banner">
            <strong>Next on the Roadmap:</strong> Module 01 (kNN &amp; DT) is our live flagship template.
            Complete it first, then we roll out {{ selected.shortTitle }} with the same interactive visual labs and textbook-grounded predictions.
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { RoadmapModule } from "../lib/types";

const props = defineProps<{
  modules: RoadmapModule[];
  ch01Href: string;
  ch01Stats: { questions: number; labs: number; formulas: number };
}>();

const filter = ref<"all" | "foundation" | "core" | "advanced">("all");
const selectedId = ref("ch01-knn-dt");

const filteredModules = computed(() =>
  filter.value === "all"
    ? props.modules
    : props.modules.filter((m) => m.difficulty === filter.value)
);

const selected = computed(
  () => props.modules.find((m) => m.id === selectedId.value) ?? props.modules[1]
);

function moduleNameById(id: string) {
  const m = props.modules.find((x) => x.id === id);
  return m ? `${m.number} · ${m.shortTitle}` : id;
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
.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 0.3rem;
}
.dot-live {
  background: #059669;
}
.dot-soon {
  background: #cbd5e1;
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
  grid-template-columns: 42px 1fr 22px;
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
  border-color: var(--ink-primary);
  background: var(--bg-surface);
  box-shadow: var(--shadow-sm);
}
@media (hover: hover) and (pointer: fine) {
  .rm-node:hover {
    border-color: var(--ink-primary);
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
.rm-live-tag {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  color: #047857;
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
