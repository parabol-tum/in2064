<template>
  <div class="exam-browser">
    <div class="exam-pills">
      <button
        type="button"
        class="ep-btn"
        :class="{ active: selectedExam === 'all' }"
        @click="selectedExam = 'all'"
      >
        All Past Exams ({{ totalExamQs }})
      </button>
      <button
        v-for="ex in examGroups"
        :key="ex.year"
        type="button"
        class="ep-btn"
        :class="{ active: selectedExam === ex.year }"
        @click="selectedExam = ex.year"
      >
        <span>{{ ex.label }}</span>
        <span class="ep-prog">{{ ex.done }}/{{ ex.items.length }}</span>
      </button>
    </div>

    <div class="exam-sections">
      <section v-for="ex in visibleGroups" :key="ex.year" class="ex-group surface-card">
        <div class="ex-head">
          <div>
            <h3>{{ ex.label }}</h3>
            <span class="ex-sub">{{ ex.items.length }} problem{{ ex.items.length === 1 ? "" : "s" }} indexed across modules</span>
          </div>
          <div class="ex-ring">
            <span>{{ ex.done }} / {{ ex.items.length }} reviewed</span>
            <div class="ex-bar">
              <div class="ex-fill" :style="{ width: Math.round((ex.done / Math.max(1, ex.items.length)) * 100) + '%' }"></div>
            </div>
          </div>
        </div>

        <ul class="ex-list">
          <li v-for="q in ex.items" :key="q.id">
            <a :href="q.href" class="ex-item" :class="{ done: !!store.reviewed[q.id], wrong: !!store.wrongBook[q.id] }">
              <span class="ex-status">{{ store.reviewed[q.id] ? "✓" : store.wrongBook[q.id] ? "⚑" : "○" }}</span>
              <span class="ex-src">{{ q.source }}</span>
              <span class="ex-title" v-html="q.titleHtml"></span>
              <span class="ex-mod">{{ q.moduleLabel }}</span>
            </a>
            <a v-if="q.variantHref" :href="q.variantHref" class="ex-variant">✦ Concept-Twist Prediction →</a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { loadStore, emptyStore } from "../lib/sm2";

export interface ExamQuestionRow {
  id: string;
  examYear: string;
  source: string;
  titleHtml: string;
  moduleLabel: string;
  href: string;
  variantHref?: string;
}

const props = defineProps<{
  items: ExamQuestionRow[];
}>();

const selectedExam = ref("all");
const store = ref(emptyStore());

const sync = () => {
  store.value = loadStore();
};

onMounted(() => {
  sync();
  window.addEventListener("ml-study-updated", sync);
});
onUnmounted(() => window.removeEventListener("ml-study-updated", sync));

const YEAR_LABELS: Record<string, string> = {
  "2026R": "Retake 2026",
  "2025": "Exam 2025",
  "2025R": "Retake 2025",
  "2024": "Exam 2024",
  "2023R": "Retake 2023",
  "2023": "Exam 2023",
  "2022R": "Retake 2022",
  "2022": "Exam 2022",
  "2021": "Exam 2021",
  "2020": "Exam 2020",
  "2019R": "Retake 2019",
  "2019": "Exam 2019",
  "2018R": "Retake 2018",
  "2018": "Exam 2018",
};

const ORDER = [
  "2026R",
  "2025R",
  "2025",
  "2024",
  "2023R",
  "2023",
  "2022R",
  "2022",
  "2021",
  "2020",
  "2019R",
  "2019",
  "2018R",
  "2018",
];

const totalExamQs = computed(() => props.items.length);

const examGroups = computed(() => {
  const map = new Map<string, ExamQuestionRow[]>();
  for (const item of props.items) {
    const arr = map.get(item.examYear) ?? [];
    arr.push(item);
    map.set(item.examYear, arr);
  }
  return [...map.entries()]
    .sort((a, b) => {
      const ia = ORDER.indexOf(a[0]);
      const ib = ORDER.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map(([year, items]) => ({
      year,
      label: YEAR_LABELS[year] ?? year,
      items,
      done: items.filter((i) => !!store.value.reviewed[i.id]).length,
    }));
});

const visibleGroups = computed(() =>
  selectedExam.value === "all"
    ? examGroups.value
    : examGroups.value.filter((g) => g.year === selectedExam.value)
);
</script>

<style scoped>
.exam-browser {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
}
.exam-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.ep-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.42rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--ink-secondary);
  transition: background-color 140ms var(--ease-out), border-color 140ms var(--ease-out), color 140ms var(--ease-out);
}
.ep-btn.active {
  background: var(--tum-blue);
  border-color: var(--tum-blue);
  color: #ffffff;
}
.ep-prog {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  opacity: 0.8;
}

.exam-sections {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}
.ex-group {
  padding: 1.25rem 1.4rem;
}
.ex-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--border-subtle);
}
.ex-head h3 {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.35rem;
  font-weight: 500;
}
.ex-sub {
  font-size: 0.78rem;
  color: var(--ink-muted);
}
.ex-ring {
  min-width: 150px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--ink-secondary);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  text-align: right;
}
.ex-bar {
  height: 6px;
  border-radius: 999px;
  background: var(--bg-subtle);
  overflow: hidden;
}
.ex-fill {
  height: 100%;
  background: var(--tum-blue);
  transition: width 180ms var(--ease-out);
}

.ex-list {
  list-style: none;
  margin: 0.65rem 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.ex-variant {
  display: inline-block;
  margin-left: 2.5rem;
  padding: 0.25rem 0.55rem;
  border-radius: 6px;
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
  font-size: 0.8rem;
  font-weight: 600;
}
.ex-item {
  display: grid;
  grid-template-columns: 22px 150px 1fr auto;
  align-items: center;
  gap: 0.65rem;
  padding: 0.6rem 0.65rem;
  border-radius: 10px;
  color: var(--ink-primary);
  font-size: 0.87rem;
  transition: background-color 140ms var(--ease-out);
}
@media (max-width: 720px) {
  .ex-item {
    grid-template-columns: 20px 1fr;
    gap: 0.3rem 0.55rem;
  }
  .ex-src,
  .ex-mod {
    grid-column: 2;
  }
}
@media (hover: hover) and (pointer: fine) {
  .ex-item:hover {
    background: var(--bg-subtle);
  }
}
.ex-status {
  font-weight: 700;
  color: var(--ink-muted);
}
.ex-item.done .ex-status {
  color: var(--accent-emerald);
}
.ex-item.wrong .ex-status {
  color: var(--accent-rose);
}
.ex-src {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--tum-blue);
  font-weight: 600;
}
.ex-title {
  font-weight: 500;
}
.ex-mod {
  font-size: 0.74rem;
  color: var(--ink-muted);
  background: var(--bg-subtle);
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  white-space: nowrap;
}
</style>
