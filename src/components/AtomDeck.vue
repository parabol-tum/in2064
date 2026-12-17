<template>
  <div v-if="atoms.length" class="atom-deck" :class="{ compact }">
    <h3 v-if="heading">{{ heading }}</h3>
    <div class="atom-grid">
      <article v-for="a in atoms" :key="a.id" class="atom-card"
        :id="compact ? undefined : a.id" :data-fid="sheet ? a.id : undefined"
        :class="{ move: a.kind === 'move', pinned: saved.has(a.id) }">
        <header>
          <span class="atom-id">{{ a.id }}</span>
          <strong v-html="a.titleHtml"></strong>
          <button type="button" class="no-print" :aria-pressed="saved.has(a.id)"
            :data-pin-btn="sheet ? a.id : undefined" @click="toggleSavedId(a.id)">
            {{ saved.has(a.id) ? "★ Saved" : sheet ? "+ Pin to A4" : compact ? "★ Save" : "★ Save to A4" }}
          </button>
        </header>
        <div v-if="a.triggerHtml" class="trigger"><span v-html="a.triggerHtml"></span> →</div>
        <div v-if="a.latexHtml" class="atom-math" v-html="a.latexHtml"></div>
        <div v-html="a.plainHtml"></div>
        <template v-if="!compact">
          <div class="example"><strong>Example</strong> <span v-html="a.exampleHtml"></span></div>
          <footer aria-label="Used in">
            <span v-for="mod in a.usedIn" :key="mod">{{ mod }}</span>
          </footer>
        </template>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import type { RenderedAtom } from "../lib/types";
import { loadStore, getSavedIds, toggleSavedId } from "../lib/sm2";

// On the static cheat sheet, CheatSheetControls manages all cards together.
defineProps<{ atoms: RenderedAtom[]; compact?: boolean; heading?: string; sheet?: boolean }>();
const saved = ref(new Set<string>());
function sync() {
  saved.value = getSavedIds(loadStore());
}
onMounted(() => {
  sync();
  window.addEventListener("ml-study-updated", sync);
});
onUnmounted(() => window.removeEventListener("ml-study-updated", sync));
</script>

<style scoped>
.atom-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.atom-card {
  min-width: 0;
  padding: 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  background: var(--bg-surface);
  color: var(--ink-secondary);
  font-size: .89rem;
  line-height: 1.6;
  scroll-margin-top: 80px;
  break-inside: avoid;
  overflow-wrap: anywhere;
}
header, footer { display: flex; flex-wrap: wrap; gap: .45rem; align-items: center; }
header { color: var(--ink-primary); margin-bottom: .55rem; }
header strong { flex: 1 1 10rem; line-height: 1.35; }
.atom-id, footer span, button {
  font-size: .74rem;
  border-radius: 999px;
  padding: .16rem .5rem;
  background: var(--bg-subtle);
}
.atom-id { font: 600 .78rem var(--font-mono); background: var(--tum-blue-soft); color: var(--tum-blue-dark); }
.move .atom-id { background: #fff1cf; color: #774400; }
.trigger { font-weight: 600; margin-bottom: .25rem; }
button { color: var(--tum-blue-dark); border: 1px solid var(--border-strong); font-weight: 600; }
button:hover, .pinned button { background: var(--tum-blue); color: white; }
.pinned, :target { border-color: var(--tum-blue); }
.atom-math, .example { overflow-x: auto; }
.example { margin-top: .6rem; }
.example strong { font-size: .78rem; margin-right: .35rem; }
footer { margin-top: .8rem; }
.compact h3 { margin: 1rem 0 .5rem; font-size: .92rem; }
.compact .atom-grid { grid-template-columns: minmax(0, 1fr); gap: .5rem; }
.compact .atom-card, :global(.cs-main.compact-a4 .atom-card) { padding: .7rem; font-size: .82rem; }
@media screen and (max-width: 820px) {
  .atom-grid { grid-template-columns: minmax(0, 1fr); }
}
@media print {
  .atom-card { font-size: 8pt; padding: 6pt; }
  footer { display: none; }
}
</style>
