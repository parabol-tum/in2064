<template>
  <div class="ai-root no-print">
    <!-- Selection Floating "Ask AI" Pill (like labuladong's askAboutSelection) -->
    <button
      v-if="selectionText && !open"
      type="button"
      class="sel-pill"
      :style="{ left: selPos.x + 'px', top: selPos.y + 'px' }"
      @mousedown.prevent="askAboutSelection"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
        <path d="M12 3l2.2 6.2L20.5 11l-6.3 1.8L12 19l-2.2-6.2L3.5 11l6.3-1.8L12 3z" />
      </svg>
      Ask AI
    </button>

    <!-- Quiet Anthropic-style Floating Trigger -->
    <button
      v-if="!open"
      type="button"
      class="ai-fab"
      aria-label="Open AI Tutor"
      @click="open = true"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 3l2.2 6.2L20.5 11l-6.3 1.8L12 19l-2.2-6.2L3.5 11l6.3-1.8L12 3z" />
      </svg>
      <span>AI Tutor</span>
    </button>

    <!-- Backdrop (mobile) -->
    <div v-if="open" class="ai-backdrop" @click="open = false"></div>

    <!-- Slide-over AI Tutor Drawer -->
    <aside class="ai-drawer" :class="{ open }" aria-label="AI Tutor Agent">
      <header class="ai-head">
        <div class="ai-head-left">
          <span class="ai-title">AI Tutor</span>
          <span class="ai-model-tag">{{ activeProviderLabel }}</span>
        </div>
        <div class="ai-head-actions">
          <button
            type="button"
            class="ai-icon-btn"
            :class="{ active: showSettings }"
            title="Model & API settings"
            @click="showSettings = !showSettings"
          >
            Settings
          </button>
          <button type="button" class="ai-icon-btn" title="New conversation" @click="resetChat">
            New
          </button>
          <button type="button" class="ai-icon-btn" aria-label="Close" @click="open = false">
            ✕
          </button>
        </div>
      </header>

      <!-- Collapsible Provider & Model Config (DeepSeek / Qwen / OpenRouter / Ollama / Custom) -->
      <div v-if="showSettings" class="ai-settings">
        <div class="set-row">
          <label class="set-lbl">Provider Preset (OpenAI-Compatible)</label>
          <div class="preset-pills">
            <button
              v-for="p in PROVIDER_PRESETS"
              :key="p.id"
              type="button"
              class="p-pill"
              :class="{ active: cfg.provider === p.id }"
              @click="selectPreset(p.id)"
            >
              {{ p.name }}
            </button>
          </div>
        </div>

        <div class="set-grid">
          <div class="set-row">
            <label class="set-lbl">Endpoint URL</label>
            <input v-model="cfg.endpoint" type="url" class="set-input" placeholder="https://api.deepseek.com/v1/chat/completions" />
          </div>
          <div class="set-row">
            <label class="set-lbl">Model</label>
            <input v-model="cfg.model" type="text" class="set-input" placeholder="deepseek-chat or qwen-plus" />
          </div>
        </div>

        <div class="set-row">
          <label class="set-lbl">
            API Key
            <span class="set-hint">{{ cfg.provider === 'ollama' ? '(Not required for local Ollama)' : '(Stored only in your browser localStorage)' }}</span>
          </label>
          <input
            v-model="cfg.apiKey"
            type="password"
            class="set-input"
            :placeholder="cfg.provider === 'ollama' ? 'Optional for Ollama' : 'sk-...'"
          />
        </div>

        <div class="set-foot">
          <label class="lang-toggle">
            <input v-model="cfg.bilingual" type="checkbox" />
            <span>English + 中文点拨 (default: 100% English)</span>
          </label>
          <button type="button" class="btn btn-primary set-save" @click="saveConfig">
            Save
          </button>
        </div>
      </div>

      <!-- Context Banner -->
      <div class="ai-ctx">
        <span class="ctx-dot"></span>
        <span class="ctx-text">Grounded in: <strong>{{ context.pageTitle }}</strong></span>
      </div>

      <!-- Quoted Selection Chip -->
      <div v-if="quotedText" class="quote-box">
        <div class="quote-top">
          <span>Quoted excerpt</span>
          <button type="button" class="quote-clear" @click="quotedText = ''">Remove</button>
        </div>
        <p class="quote-body">“{{ quotedText }}”</p>
      </div>

      <!-- Messages Stream -->
      <div ref="scrollRef" class="ai-messages">
        <div v-if="messages.length === 0" class="ai-welcome">
          <p class="w-title">How can I help with this chapter?</p>
          <p class="w-sub">
            Select any text or formula on the page to ask about it directly, or pick an exam-tutor skill below.
            Supports <strong>DeepSeek</strong>, <strong>Qwen</strong>, <strong>OpenRouter</strong>, and free local <strong>Ollama</strong>.
          </p>

          <div class="skills-grid">
            <button
              v-for="sk in skills"
              :key="sk.title"
              type="button"
              class="skill-btn"
              @click="sendMessage(sk.prompt)"
            >
              <span class="sk-title">{{ sk.title }}</span>
              <span class="sk-desc">{{ sk.desc }}</span>
            </button>
          </div>
        </div>

        <div v-for="(msg, idx) in messages" :key="idx" class="msg" :class="msg.role">
          <div class="msg-role">{{ msg.role === "user" ? "You" : activeProviderLabel }}</div>
          <div class="msg-body" v-html="renderMsgHtml(msg.content)"></div>
        </div>

        <div v-if="streaming" class="thinking-bar">
          <span>Reasoning &amp; streaming…</span>
          <button type="button" class="stop-btn" @click="stopStream">Stop</button>
        </div>

        <div v-if="errorMsg" class="ai-error">
          {{ errorMsg }}
          <button type="button" class="err-cfg-btn" @click="showSettings = true">Open Settings</button>
        </div>
      </div>

      <!-- Input Bar -->
      <form class="ai-composer" @submit.prevent="handleSubmit">
        <textarea
          v-model="draft"
          rows="2"
          class="ai-input"
          placeholder="Ask about an intuition, derivation, or exam trap… (Enter to send)"
          @keydown.enter.exact.prevent="handleSubmit"
        ></textarea>
        <button type="submit" class="btn btn-primary ai-send" :disabled="streaming || !draft.trim()">
          Send
        </button>
      </form>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from "vue";
import katex from "katex";
import { loadStore } from "../lib/sm2";

export interface TutorContext {
  pageTitle: string;
  moduleSummary: string;
  formulas?: { id: string; title: string; source: string }[];
  questions?: { id: string; source: string; tier: string; topic: string; title: string }[];
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const props = defineProps<{
  context: TutorContext;
}>();

const PROVIDER_PRESETS = [
  {
    id: "deepseek",
    name: "DeepSeek",
    endpoint: "https://api.deepseek.com/v1/chat/completions",
    model: "deepseek-chat",
  },
  {
    id: "qwen",
    name: "Qwen (DashScope)",
    endpoint: "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
    model: "qwen-plus",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    model: "qwen/qwen-2.5-72b-instruct:free",
  },
  {
    id: "ollama",
    name: "Ollama (Local)",
    endpoint: "http://localhost:11434/v1/chat/completions",
    model: "qwen2.5:7b",
  },
  {
    id: "custom",
    name: "Custom Proxy",
    endpoint: "",
    model: "deepseek-chat",
  },
];

const CFG_KEY = "tum-in2064-ai-tutor-cfg-v1";

const open = ref(false);
const showSettings = ref(false);
const draft = ref("");
const quotedText = ref("");
const selectionText = ref("");
const selPos = reactive({ x: 0, y: 0 });
const messages = ref<ChatMsg[]>([]);
const streaming = ref(false);
const errorMsg = ref("");
const scrollRef = ref<HTMLElement | null>(null);
let abortCtrl: AbortController | null = null;

const cfg = reactive({
  provider: "deepseek",
  endpoint: "https://api.deepseek.com/v1/chat/completions",
  model: "deepseek-chat",
  apiKey: "",
  bilingual: false,
});

const activeProviderLabel = computed(() => {
  const p = PROVIDER_PRESETS.find((x) => x.id === cfg.provider);
  return `${p?.name ?? "Custom"} · ${cfg.model}`;
});

const skills = computed(() => [
  {
    title: "Intuitive Walkthrough",
    desc: "Explain the core geometry of this module in plain English before equations.",
    prompt: `Give me a crisp, intuitive geometric walkthrough of "${props.context.pageTitle}" before diving into formulas. Keep it scannable and exam-focused.`,
  },
  {
    title: "Plan Next Study Step",
    desc: "Reads your local reviewed progress & Wrong Book to prioritize what to drill next.",
    prompt: "Look at my current review progress and Wrong Book items for this module, then recommend the exact next 3 problems I should solve and why.",
  },
  {
    title: "Visual Diagram Breakdown",
    desc: "Break down the trickiest concept in this module with a clean step-by-step ASCII diagram.",
    prompt: `Pick the single most frequently missed exam concept in "${props.context.pageTitle}" and explain it with a clean step-by-step visual/ASCII diagram and concrete numbers.`,
  },
  {
    title: "Distill Exam Cheat Sheet",
    desc: "Turn this module's formulas and your notes into a compact exam-room checklist.",
    prompt: `Distill the highest-yield formulas (citing their exact formula IDs from this module), exam signals, and top 5 traps in "${props.context.pageTitle}" into a compact Cheat Sheet checklist.`,
  },
]);

function selectPreset(id: string) {
  cfg.provider = id;
  const p = PROVIDER_PRESETS.find((x) => x.id === id);
  if (p && id !== "custom") {
    cfg.endpoint = p.endpoint;
    cfg.model = p.model;
  }
}

function saveConfig() {
  try {
    window.localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
  showSettings.value = false;
  errorMsg.value = "";
}

function resetChat() {
  stopStream();
  messages.value = [];
  errorMsg.value = "";
}

function stopStream() {
  if (abortCtrl) {
    abortCtrl.abort();
    abortCtrl = null;
  }
  streaming.value = false;
}

function onSelectionChange() {
  if (open.value) {
    selectionText.value = "";
    return;
  }
  const sel = window.getSelection();
  const txt = sel?.toString().trim() ?? "";
  if (txt.length >= 6 && txt.length <= 500 && sel && sel.rangeCount > 0) {
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      selectionText.value = txt;
      selPos.x = Math.max(16, Math.min(window.innerWidth - 110, rect.left + rect.width / 2 - 42));
      selPos.y = Math.max(64, rect.top - 40);
      return;
    }
  }
  selectionText.value = "";
}

function askAboutSelection() {
  quotedText.value = selectionText.value;
  selectionText.value = "";
  open.value = true;
  if (!draft.value.trim()) {
    draft.value = "Explain this excerpt intuitively, show how it connects to TUM IN2064 exam problems, and point out any traps.";
  }
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && open.value) {
    open.value = false;
  }
}

onMounted(() => {
  try {
    const saved = window.localStorage.getItem(CFG_KEY);
    if (saved) Object.assign(cfg, JSON.parse(saved));
  } catch {
    // ignore
  }
  document.addEventListener("mouseup", onSelectionChange);
  window.addEventListener("keydown", onKeyDown);
});

onUnmounted(() => {
  document.removeEventListener("mouseup", onSelectionChange);
  window.removeEventListener("keydown", onKeyDown);
  stopStream();
});

function buildSystemPrompt(): string {
  const store = loadStore();
  const reviewedIds = Object.keys(store.reviewed);
  const wrongIds = Object.keys(store.wrongBook).filter((k) => store.wrongBook[k]);
  const noteEntries = Object.entries(store.notes).slice(0, 6);

  const formulaList = (props.context.formulas ?? [])
    .map((f) => `- ${f.id}: ${f.title} (${f.source})`)
    .join("\n");
  const qList = (props.context.questions ?? [])
    .map((q) => `- [${q.id}] (${q.tier}) ${q.source}: ${q.title}`)
    .join("\n");

  return [
    `You are an expert Machine Learning Tutor for TUM IN2064 (Prof. Dr. Stephan Günnemann).`,
    `Style rules: Be crisp, intuition-first, and structured. Use short paragraphs, bullet points, and LaTeX math ($...$ inline, $$...$$ display). Cite the page's numbered formula IDs (e.g. F1.1–F9.5) and exact exam sources whenever relevant.`,
    cfg.bilingual
      ? `Language: Respond primarily in clear academic English, adding brief Chinese intuition cues (中文点拨) for tricky concepts.`
      : `Language: Respond in clear, idiomatic academic English to build the student's English ML fluency.`,
    `\nCurrent Page: ${props.context.pageTitle}`,
    `Module Context: ${props.context.moduleSummary}`,
    formulaList ? `\nAvailable Formulas:\n${formulaList}` : "",
    qList ? `\nAvailable Problems:\n${qList}` : "",
    `\nStudent Local Progress (live from browser):`,
    `- Reviewed problem IDs (${reviewedIds.length}): ${reviewedIds.join(", ") || "none yet"}`,
    `- Wrong Book IDs (${wrongIds.length}): ${wrongIds.join(", ") || "none yet"}`,
    noteEntries.length
      ? `- Personal notes:\n${noteEntries.map(([k, v]) => `  * ${k}: ${v}`).join("\n")}`
      : `- Personal notes: none yet`,
  ]
    .filter(Boolean)
    .join("\n");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderMsgHtml(md: string): string {
  if (!md) return "";
  const tokens: string[] = [];
  let s = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => {
    const idx = tokens.length;
    try {
      tokens.push(`<div class="katex-block-wrap">${katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false })}</div>`);
    } catch {
      tokens.push(`<code>${escapeHtml(tex)}</code>`);
    }
    return `@@M_${idx}@@`;
  });
  s = s.replace(/\$([^$\n]+?)\$/g, (_, tex: string) => {
    const idx = tokens.length;
    try {
      tokens.push(katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false }));
    } catch {
      tokens.push(`<code>${escapeHtml(tex)}</code>`);
    }
    return `@@M_${idx}@@`;
  });

  s = escapeHtml(s);
  s = s.replace(/```([\s\S]*?)```/g, '<pre class="ai-pre"><code>$1</code></pre>');
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  s = s.replace(/^###\s+(.+)$/gm, "<h4>$1</h4>");
  s = s.replace(/^##\s+(.+)$/gm, "<h4>$1</h4>");
  s = s.replace(/\n/g, "<br/>");
  s = s.replace(/@@M_(\d+)@@/g, (_, idx: string) => tokens[Number(idx)] ?? "");
  return s;
}

async function scrollBottom() {
  await nextTick();
  if (scrollRef.value) {
    scrollRef.value.scrollTop = scrollRef.value.scrollHeight;
  }
}

function handleSubmit() {
  const txt = draft.value.trim();
  if (!txt || streaming.value) return;
  const finalPrompt = quotedText.value
    ? `Regarding this excerpt:\n> "${quotedText.value}"\n\n${txt}`
    : txt;
  draft.value = "";
  quotedText.value = "";
  sendMessage(finalPrompt);
}

async function sendMessage(userText: string) {
  errorMsg.value = "";
  if (!cfg.endpoint.trim()) {
    showSettings.value = true;
    errorMsg.value = "Please enter an OpenAI-compatible Endpoint URL in Settings.";
    return;
  }
  if (cfg.provider !== "ollama" && !cfg.apiKey.trim()) {
    showSettings.value = true;
    errorMsg.value = `Add your ${cfg.provider.toUpperCase()} API key in Settings (or switch to local Ollama for keyless mode).`;
    return;
  }

  messages.value.push({ role: "user", content: userText });
  messages.value.push({ role: "assistant", content: "" });
  const assistantIdx = messages.value.length - 1;
  streaming.value = true;
  await scrollBottom();

  abortCtrl = new AbortController();

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (cfg.apiKey.trim()) {
      headers["Authorization"] = `Bearer ${cfg.apiKey.trim()}`;
    }

    const res = await fetch(cfg.endpoint, {
      method: "POST",
      headers,
      signal: abortCtrl.signal,
      body: JSON.stringify({
        model: cfg.model,
        stream: true,
        temperature: 0.3,
        messages: [
          { role: "system", content: buildSystemPrompt() },
          ...messages.value.slice(0, assistantIdx).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        ],
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 180) || res.statusText}`);
    }

    const reader = res.body?.getReader();
    if (!reader) {
      const data = await res.json();
      messages.value[assistantIdx].content = data.choices?.[0]?.message?.content ?? "";
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") break;
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed.choices?.[0]?.delta?.content ?? "";
          if (delta) {
            messages.value[assistantIdx].content += delta;
            await scrollBottom();
          }
        } catch {
          // ignore partial JSON frames
        }
      }
    }
  } catch (err: unknown) {
    if ((err as Error)?.name !== "AbortError") {
      errorMsg.value = `Request failed: ${(err as Error)?.message ?? String(err)}`;
      if (!messages.value[assistantIdx].content) {
        messages.value.pop();
      }
    }
  } finally {
    streaming.value = false;
    abortCtrl = null;
  }
}
</script>

<style scoped>
.sel-pill {
  position: fixed;
  z-index: 95;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.34rem 0.72rem;
  border-radius: 999px;
  border: none;
  background: var(--ink-primary);
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 600;
  box-shadow: var(--shadow-md);
  transition: transform 140ms var(--ease-out), opacity 140ms var(--ease-out);
}
.sel-pill:active {
  transform: scale(0.95);
}

.ai-fab {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 80;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1.05rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: var(--ink-primary);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 600;
  box-shadow: var(--shadow-md);
  transition: transform 160ms var(--ease-out), background-color 160ms var(--ease-out);
}
.ai-fab:active {
  transform: scale(0.96);
}
@media (hover: hover) and (pointer: fine) {
  .ai-fab:hover {
    background: #2b2b28;
  }
}

.ai-backdrop {
  position: fixed;
  inset: 0;
  z-index: 84;
  background: rgba(20, 20, 19, 0.18);
}

.ai-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 90;
  width: min(440px, 100vw);
  background: var(--bg-page);
  border-left: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 240ms var(--ease-out);
}
.ai-drawer.open {
  transform: translateX(0);
}

.ai-head {
  padding: 0.95rem 1.15rem;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.ai-head-left {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}
.ai-title {
  font-weight: 600;
  font-size: 0.94rem;
}
.ai-model-tag {
  font-family: var(--font-mono);
  font-size: 0.69rem;
  color: var(--ink-muted);
  background: var(--bg-subtle);
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 170px;
}

.ai-head-actions {
  display: flex;
  gap: 0.3rem;
}
.ai-icon-btn {
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--ink-secondary);
  font-size: 0.76rem;
  font-weight: 500;
  padding: 0.28rem 0.58rem;
  border-radius: 7px;
}
.ai-icon-btn.active {
  background: var(--ink-primary);
  border-color: var(--ink-primary);
  color: #ffffff;
}

/* Settings Panel */
.ai-settings {
  padding: 0.95rem 1.15rem;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}
.set-row {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.set-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 0.55rem;
}
.set-lbl {
  font-size: 0.73rem;
  font-weight: 600;
  color: var(--ink-secondary);
}
.set-hint {
  font-weight: 400;
  color: var(--ink-muted);
}
.preset-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.p-pill {
  padding: 0.24rem 0.6rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.74rem;
  font-weight: 500;
  color: var(--ink-secondary);
}
.p-pill.active {
  background: var(--ink-primary);
  border-color: var(--ink-primary);
  color: #ffffff;
}
.set-input {
  width: 100%;
  padding: 0.42rem 0.65rem;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--ink-primary);
}
.set-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.lang-toggle {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.76rem;
  color: var(--ink-secondary);
  cursor: pointer;
}
.set-save {
  padding: 0.38rem 0.9rem;
  font-size: 0.78rem;
}

.ai-ctx {
  padding: 0.5rem 1.15rem;
  font-size: 0.75rem;
  color: var(--ink-muted);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  gap: 0.45rem;
}
.ctx-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-emerald);
  flex-shrink: 0;
}

.quote-box {
  margin: 0.7rem 1.15rem 0;
  padding: 0.6rem 0.8rem;
  border-radius: 10px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-left: 2.5px solid var(--tum-blue);
}
.quote-top {
  display: flex;
  justify-content: space-between;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--ink-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.quote-clear {
  border: none;
  background: none;
  color: var(--tum-blue);
  font-size: 0.72rem;
  font-weight: 600;
}
.quote-body {
  margin: 0.25rem 0 0;
  font-size: 0.8rem;
  color: var(--ink-secondary);
  line-height: 1.45;
}

.ai-messages {
  flex: 1;
  overflow-y: auto;
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.ai-welcome {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.w-title {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 1.3rem;
  color: var(--ink-primary);
}
.w-sub {
  margin: 0;
  font-size: 0.83rem;
  color: var(--ink-secondary);
  line-height: 1.55;
}

.skills-grid {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.35rem;
}
.skill-btn {
  text-align: left;
  padding: 0.75rem 0.9rem;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
  transition: border-color 150ms var(--ease-out), transform 120ms var(--ease-out);
}
.skill-btn:active {
  transform: scale(0.98);
}
@media (hover: hover) and (pointer: fine) {
  .skill-btn:hover {
    border-color: var(--ink-primary);
  }
}
.sk-title {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--ink-primary);
}
.sk-desc {
  font-size: 0.76rem;
  color: var(--ink-muted);
}

.msg {
  padding: 0.8rem 0.95rem;
  border-radius: 12px;
  font-size: 0.86rem;
  line-height: 1.6;
}
.msg.user {
  background: var(--bg-subtle);
  align-self: flex-end;
  max-width: 92%;
}
.msg.assistant {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}
.msg-role {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ink-muted);
  margin-bottom: 0.3rem;
}
.msg-body :deep(h4) {
  margin: 0.5rem 0 0.25rem;
  font-size: 0.9rem;
}
.msg-body :deep(.ai-pre) {
  background: var(--bg-subtle);
  padding: 0.6rem;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 0.78rem;
}

.thinking-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
  color: var(--ink-muted);
  padding: 0.35rem 0.5rem;
}
.stop-btn {
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  border-radius: 6px;
  padding: 0.18rem 0.55rem;
  font-size: 0.74rem;
}

.ai-error {
  padding: 0.7rem 0.85rem;
  border-radius: 10px;
  background: var(--accent-rose-soft);
  color: var(--accent-rose);
  font-size: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}
.err-cfg-btn {
  align-self: flex-start;
  border: 1px solid var(--accent-rose);
  background: #ffffff;
  color: var(--accent-rose);
  border-radius: 6px;
  padding: 0.24rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.ai-composer {
  padding: 0.85rem 1.15rem;
  background: var(--bg-surface);
  border-top: 1px solid var(--border-subtle);
  display: flex;
  gap: 0.55rem;
  align-items: flex-end;
}
.ai-input {
  flex: 1;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  padding: 0.55rem 0.75rem;
  font-family: var(--font-sans);
  font-size: 0.85rem;
  resize: none;
  background: var(--bg-page);
  color: var(--ink-primary);
}
.ai-send {
  padding: 0.58rem 0.95rem;
}
.ai-send:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
