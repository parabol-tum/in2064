<template>
  <div class="gsearch-wrap">
    <div class="gs-input-box">
      <svg class="gs-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        ref="inputRef"
        v-model="query"
        type="search"
        class="gs-input"
        :placeholder="`Search ${items.length} entries (e.g. M3, proof signals, F1.6, KKT)…`"
        aria-label="Search site-wide"
        @focus="focused = true"
      />
      <kbd v-if="!query" class="gs-kbd">/</kbd>
      <button v-else type="button" class="gs-clear" @click="query = ''">Clear</button>
    </div>

    <div v-if="query.trim().length >= 2" class="gs-results surface-card">
      <div class="gs-res-head">
        <span>{{ matches.length }} match{{ matches.length === 1 ? "" : "es" }}</span>
        <span class="gs-hint">Press Esc to clear</span>
      </div>

      <div v-if="matches.length === 0" class="gs-empty">
        No matches for “{{ query }}”.
      </div>

      <ul v-else class="gs-list">
        <li v-for="item in matches.slice(0, 12)" :key="item.href + item.id">
          <a :href="item.href" class="gs-row">
            <span class="gs-kind" :class="item.kind">{{ item.badge }}</span>
            <div class="gs-text">
              <div class="gs-title" v-html="highlight(item.title)"></div>
              <div class="gs-meta" v-html="highlight(item.meta)"></div>
            </div>
            <span class="gs-go">→</span>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";

export interface SearchEntry {
  id: string;
  kind: "question" | "formula" | "module" | "theorem" | "move";
  badge: string;
  title: string;
  meta: string;
  searchText: string;
  href: string;
}

const props = defineProps<{
  items: SearchEntry[];
}>();

const query = ref("");
const focused = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);

const matches = computed(() => {
  const tokens = query.value
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return [];
  return props.items.filter((item) => {
    const hay = `${item.badge} ${item.title} ${item.meta} ${item.searchText}`.toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });
});

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlight(text: string): string {
  const tokens = query.value
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!tokens.length) return escapeHtml(text);
  const rx = new RegExp(`(${tokens.join("|")})`, "gi");
  let out = "";
  let last = 0;
  for (const m of text.matchAll(rx)) {
    const start = m.index ?? 0;
    const match = m[0];
    if (start > last) out += escapeHtml(text.slice(last, start));
    out += `<mark class="gs-hit">${escapeHtml(match)}</mark>`;
    last = start + match.length;
  }
  if (last < text.length) out += escapeHtml(text.slice(last));
  return out;
}

function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName;
  const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
    e.preventDefault();
    inputRef.value?.focus();
  } else if (e.key === "Escape" && query.value) {
    query.value = "";
    inputRef.value?.blur();
  }
}

onMounted(() => window.addEventListener("keydown", onKey));
onUnmounted(() => window.removeEventListener("keydown", onKey));
</script>

<style scoped>
.gsearch-wrap {
  position: relative;
  max-width: 680px;
  margin-top: 1.75rem;
}
.gs-input-box {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  padding: 0.55rem 0.9rem;
  box-shadow: var(--shadow-xs);
  transition: border-color 150ms var(--ease-out), box-shadow 150ms var(--ease-out);
}
.gs-input-box:focus-within {
  border-color: var(--tum-blue);
  box-shadow: 0 0 0 3px var(--tum-blue-ring);
}
.gs-ic {
  color: var(--ink-muted);
  flex-shrink: 0;
}
.gs-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: var(--font-sans);
  font-size: 0.92rem;
  color: var(--ink-primary);
}
.gs-kbd {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ink-muted);
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  padding: 0.12rem 0.42rem;
  border-radius: 5px;
}
.gs-clear {
  border: none;
  background: none;
  color: var(--ink-muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.gs-results {
  margin-top: 0.55rem;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}
.gs-res-head {
  display: flex;
  justify-content: space-between;
  padding: 0.55rem 0.95rem;
  font-size: 0.75rem;
  color: var(--ink-muted);
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-page);
}
.gs-empty {
  padding: 1.25rem;
  text-align: center;
  font-size: 0.86rem;
  color: var(--ink-muted);
}
.gs-list {
  list-style: none;
  margin: 0;
  padding: 0.35rem;
  max-height: 360px;
  overflow-y: auto;
}
.gs-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 0.7rem;
  border-radius: 10px;
  color: var(--ink-primary);
  transition: background-color 140ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .gs-row:hover {
    background: var(--bg-subtle);
  }
}
.gs-kind {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  white-space: nowrap;
}
.gs-kind.move, .gs-kind.theorem, .gs-kind.formula {
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.gs-kind.question {
  background: var(--bg-subtle);
  color: var(--ink-secondary);
}
.gs-kind.module {
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
}
.gs-title {
  font-size: 0.87rem;
  font-weight: 600;
  line-height: 1.35;
}
.gs-meta {
  font-size: 0.76rem;
  color: var(--ink-muted);
  margin-top: 0.1rem;
}
.gs-go {
  color: var(--ink-muted);
  font-size: 0.86rem;
}
:deep(mark.gs-hit) {
  background: rgba(48, 112, 179, 0.18);
  color: var(--ink-primary);
  padding: 0 0.15em;
  border-radius: 3px;
  font-weight: 700;
}
</style>
