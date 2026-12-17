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
          <div class="set-lbl-row">
            <label class="set-lbl">Provider Preset (OpenAI-Compatible)</label>
            <a
              v-if="activePreset?.keyUrl"
              :href="activePreset.keyUrl"
              target="_blank"
              rel="noopener"
              class="key-help-link"
            >
              Get {{ activePreset.name }} API key ↗
            </a>
          </div>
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

        <div v-if="activePreset?.models?.length || fetchedModels.length" class="set-row">
          <div class="set-lbl-row">
            <label class="set-lbl">Quick Model Pick <span class="set-hint">(or type any model ID below)</span></label>
            <button
              type="button"
              class="fetch-models-btn"
              :disabled="fetchingModels"
              @click="fetchAvailableModels"
            >
              {{ fetchingModels ? "Loading…" : "↻ Fetch my models" }}
            </button>
          </div>
          <div class="preset-pills">
            <button
              v-for="m in displayedModels"
              :key="m.id"
              type="button"
              class="p-pill model-pill"
              :class="{ active: cfg.model === m.id }"
              @click="cfg.model = m.id"
            >
              {{ m.label }}
            </button>
          </div>
        </div>

        <div class="set-grid">
          <div class="set-row">
            <label class="set-lbl">Endpoint URL</label>
            <input v-model="cfg.endpoint" type="url" class="set-input" placeholder="https://generativelanguage.googleapis.com/v1beta/openai/chat/completions" />
          </div>
          <div class="set-row">
            <label class="set-lbl">Model ID</label>
            <input v-model="cfg.model" type="text" class="set-input" placeholder="gemini-4-hydrogen or deepseek-chat" />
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
            :placeholder="activePreset?.keyPlaceholder ?? 'sk-...'"
          />
        </div>

        <div v-if="testStatus" class="test-banner" :class="testStatus.ok ? 'ok' : 'bad'">
          {{ testStatus.msg }}
        </div>

        <div class="set-foot">
          <label class="lang-toggle">
            <input v-model="cfg.bilingual" type="checkbox" />
            <span>English + 中文点拨</span>
          </label>
          <div class="set-btns">
            <button type="button" class="btn set-test" :disabled="testing" @click="testConnection">
              {{ testing ? "Testing…" : "Test" }}
            </button>
            <button type="button" class="btn btn-primary set-save" @click="saveConfig">
              Save
            </button>
          </div>
        </div>
      </div>

      <!-- Context & Mode Banner -->
      <div class="ai-ctx">
        <div class="ai-ctx-left">
          <span class="ctx-dot"></span>
          <span class="ctx-text">IN2064 Grounded · <strong>{{ context.pageTitle }}</strong></span>
        </div>
        <div class="mode-pills" role="group" aria-label="Tutor pedagogy mode">
          <button
            type="button"
            class="m-pill"
            :class="{ active: tutorMode === 'hint' }"
            title="Socratic mode: guides you step by step without spoiling the final answer"
            @click="tutorMode = 'hint'"
          >
            Hint Mode
          </button>
          <button
            type="button"
            class="m-pill"
            :class="{ active: tutorMode === 'full' }"
            title="Show full TUM step-by-step derivation and point breakdown"
            @click="tutorMode = 'full'"
          >
            Full Solution
          </button>
        </div>
      </div>

      <!-- Focused Problem Context Card (loaded when clicking Ask AI on a question) -->
      <div v-if="focusedProblem" class="focus-box">
        <div class="focus-top">
          <span class="focus-tag">Focused Problem · {{ focusedProblem.source }}</span>
          <button type="button" class="quote-clear" @click="clearFocusedProblem">Clear</button>
        </div>
        <div class="focus-title">{{ focusedProblem.title }}</div>
        <div class="focus-meta">
          Injected: full prompt · {{ focusedFormulas.length }} exact formula{{ focusedFormulas.length === 1 ? "" : "s" }} · TUM grading rubric · {{ focusedProblem.traps.length }} traps{{ focusedProblem.studentAttempt ? " · your attempt" : "" }}
        </div>
        <div class="focus-chips">
          <button type="button" class="f-chip f-chip-snap" @click="triggerPhotoPicker">
            📷 Snap &amp; Grade Handwritten
          </button>
          <button type="button" class="f-chip" @click="askFocused('hint')">
            Step-1 Hint (no spoiler)
          </button>
          <button type="button" class="f-chip" @click="askFocused('traps')">
            Check my traps
          </button>
          <button type="button" class="f-chip" @click="askFocused('full')">
            Full TUM grading steps
          </button>
          <button type="button" class="f-chip" @click="askFocused('twist')">
            Isomorphic exam twist
          </button>
        </div>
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
          <p class="w-title">Parabol Exam-Grounded Tutor</p>
          <p class="w-sub">
            Grounded in <strong>Prof. Günnemann's IN2064 notation, formulas (F1.1–F9.5), grading rubrics &amp; traps</strong>.
            Click <strong>✦ Ask AI</strong> on any problem, highlight any formula, or pick a skill below.
            Supports <strong>DeepSeek</strong>, <strong>Qwen</strong>, <strong>Gemini</strong>, <strong>OpenRouter</strong> &amp; local <strong>Ollama</strong>.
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
          <img v-if="msg.imageUrl" :src="msg.imageUrl" alt="Uploaded handwritten solution" class="msg-img" />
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

      <!-- Pending Handwritten Photo Attachment -->
      <div v-if="pendingImage" class="att-bar">
        <img :src="pendingImage" alt="Handwritten draft preview" class="att-thumb" />
        <div class="att-info">
          <strong>Handwritten photo ready</strong>
          <span>Works with Gemini 4 / 3.8 Flash or Qwen-VL for Snap &amp; Grade</span>
        </div>
        <button type="button" class="quote-clear" @click="pendingImage = ''">Remove</button>
      </div>

      <!-- Input Bar -->
      <form class="ai-composer" @submit.prevent="handleSubmit">
        <input
          ref="photoInputRef"
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          @change="onPhotoPicked"
        />
        <button
          type="button"
          class="cam-btn"
          title="Snap & Grade: upload or photograph handwritten derivation (or Ctrl+V paste screenshot)"
          @click="triggerPhotoPicker"
        >
          📷
        </button>
        <textarea
          v-model="draft"
          rows="2"
          class="ai-input"
          placeholder="Ask, paste screenshot (Ctrl+V), or tap 📷 to grade handwritten work…"
          @keydown.enter.exact.prevent="handleSubmit"
          @paste="onPasteImage"
        ></textarea>
        <button type="submit" class="btn btn-primary ai-send" :disabled="streaming || (!draft.trim() && !pendingImage)">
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
import { trackEvent } from "../lib/client/analytics";
import type { QuestionAiContext } from "../lib/types";

export interface TutorFormulaContext {
  id: string;
  title: string;
  latex?: string;
  intuition?: string;
  watchOut?: string;
  source: string;
}

export interface TutorContext {
  pageTitle: string;
  moduleSummary: string;
  reading?: string;
  formulas?: TutorFormulaContext[];
  questions?: { id: string; source: string; tier: string; topic: string; title: string }[];
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
}

const props = defineProps<{
  context: TutorContext;
}>();

interface ProviderPreset {
  id: string;
  name: string;
  endpoint: string;
  model: string;
  keyUrl?: string;
  keyPlaceholder?: string;
  models: { id: string; label: string }[];
}

const PROVIDER_PRESETS: ProviderPreset[] = [
  {
    id: "gemini",
    name: "Gemini",
    endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    model: "gemini-4-hydrogen",
    keyUrl: "https://aistudio.google.com/apikey",
    keyPlaceholder: "AIzaSy...",
    models: [
      { id: "gemini-4-hydrogen", label: "4 Hydrogen (Fast · Vision)" },
      { id: "gemini-4-neon", label: "4 Neon (Frontier STEM)" },
      { id: "gemini-4-carbon", label: "4 Carbon (Deep Proofs)" },
      { id: "gemini-3.8-flash", label: "3.8 Flash" },
      { id: "gemini-3.5-flash-lite", label: "3.5 Flash-Lite (Free)" },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    endpoint: "https://api.deepseek.com/v1/chat/completions",
    model: "deepseek-chat",
    keyUrl: "https://platform.deepseek.com/api_keys",
    keyPlaceholder: "sk-...",
    models: [
      { id: "deepseek-chat", label: "DeepSeek-V3" },
      { id: "deepseek-reasoner", label: "DeepSeek-R1 (Proofs)" },
    ],
  },
  {
    id: "qwen",
    name: "Qwen (DashScope)",
    endpoint: "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
    model: "qwen-plus",
    keyUrl: "https://bailian.console.aliyun.com/",
    keyPlaceholder: "sk-...",
    models: [
      { id: "qwen-plus", label: "Qwen Plus" },
      { id: "qwen-max", label: "Qwen Max" },
      { id: "qwen-vl-max", label: "Qwen VL Max (Vision)" },
    ],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    endpoint: "https://openrouter.ai/api/v1/chat/completions",
    model: "qwen/qwen-2.5-72b-instruct:free",
    keyUrl: "https://openrouter.ai/keys",
    keyPlaceholder: "sk-or-...",
    models: [
      { id: "qwen/qwen-2.5-72b-instruct:free", label: "Qwen 72B (Free)" },
      { id: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash" },
      { id: "deepseek/deepseek-r1:free", label: "DeepSeek R1 (Free)" },
    ],
  },
  {
    id: "ollama",
    name: "Ollama (Local)",
    endpoint: "http://localhost:11434/v1/chat/completions",
    model: "qwen2.5:7b",
    keyPlaceholder: "Optional for local Ollama",
    models: [
      { id: "qwen2.5:7b", label: "qwen2.5:7b" },
      { id: "deepseek-r1:8b", label: "deepseek-r1:8b" },
      { id: "qwen2.5vl:7b", label: "qwen2.5vl:7b (Vision)" },
    ],
  },
  {
    id: "custom",
    name: "Custom / Parabol Proxy",
    endpoint: "",
    model: "gemini-4-hydrogen",
    keyPlaceholder: "Bearer token or Pass key",
    models: [],
  },
];

const CFG_KEY = "tum-in2064-ai-tutor-cfg-v1";

const open = ref(false);
const showSettings = ref(false);
const tutorMode = ref<"hint" | "full">("hint");
const focusedProblem = ref<QuestionAiContext | null>(null);
const focusedFormulas = ref<TutorFormulaContext[]>([]);
const draft = ref("");
const pendingImage = ref("");
const photoInputRef = ref<HTMLInputElement | null>(null);
const testing = ref(false);
const testStatus = ref<{ ok: boolean; msg: string } | null>(null);
const fetchingModels = ref(false);
const fetchedModels = ref<{ id: string; label: string }[]>([]);
const quotedText = ref("");
const selectionText = ref("");
const selPos = reactive({ x: 0, y: 0 });
const messages = ref<ChatMsg[]>([]);
const streaming = ref(false);
const errorMsg = ref("");
const scrollRef = ref<HTMLElement | null>(null);
let abortCtrl: AbortController | null = null;

const cfg = reactive({
  provider: "gemini",
  endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
  model: "gemini-4-hydrogen",
  apiKey: "",
  bilingual: false,
});

const activePreset = computed(() =>
  PROVIDER_PRESETS.find((x) => x.id === cfg.provider)
);

const displayedModels = computed(() =>
  fetchedModels.value.length ? fetchedModels.value : (activePreset.value?.models ?? [])
);

async function fetchAvailableModels() {
  testStatus.value = null;
  if (cfg.provider !== "ollama" && !cfg.apiKey.trim()) {
    testStatus.value = { ok: false, msg: "Paste your API key first, then click Fetch my models." };
    return;
  }
  fetchingModels.value = true;
  try {
    let list: { id: string; label: string }[] = [];
    if (cfg.provider === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cfg.apiKey.trim())}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw = (data.models ?? []) as { name: string; displayName?: string; supportedGenerationMethods?: string[] }[];
      list = raw
        .filter(
          (m) =>
            m.supportedGenerationMethods?.includes("generateContent") &&
            /gemini-(4|3)/i.test(m.name) &&
            !/embedding|imagen|veo|tts|audio|live/i.test(m.name)
        )
        .map((m) => {
          const id = m.name.replace(/^models\//, "");
          return { id, label: m.displayName?.replace(/^Gemini\s+/i, "") || id };
        })
        .slice(0, 10);
    } else {
      const base = cfg.endpoint.replace(/\/chat\/completions\/?$/, "");
      const headers: Record<string, string> = {};
      if (cfg.apiKey.trim()) headers["Authorization"] = `Bearer ${cfg.apiKey.trim()}`;
      const res = await fetch(`${base}/models`, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw = (data.data ?? []) as { id: string }[];
      list = raw.slice(0, 10).map((m) => ({ id: m.id, label: m.id }));
    }
    if (!list.length) {
      testStatus.value = { ok: false, msg: "No chat models returned — type a model ID manually below." };
      return;
    }
    fetchedModels.value = list;
    if (!list.some((x) => x.id === cfg.model)) {
      cfg.model = list[0].id;
    }
    testStatus.value = { ok: true, msg: `✓ Loaded ${list.length} available models from your account.` };
  } catch (e) {
    testStatus.value = { ok: false, msg: `Could not fetch models: ${(e as Error)?.message ?? String(e)}` };
  } finally {
    fetchingModels.value = false;
  }
}

const activeProviderLabel = computed(() => {
  return `${activePreset.value?.name ?? "Custom"} · ${cfg.model}`;
});

function triggerPhotoPicker() {
  photoInputRef.value?.click();
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxDim = 1400;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function attachImageFile(file: File) {
  try {
    pendingImage.value = await compressImage(file);
    errorMsg.value = "";
    if (!draft.value.trim()) {
      draft.value = focusedProblem.value
        ? "Grade my handwritten solution strictly against the TUM IN2064 rubric: give a per-step point breakdown, pinpoint any sign/factor/notation error, estimate my score, and suggest one concrete fix."
        : "Read my handwritten ML derivation in this photo, check every step against TUM IN2064 conventions, pinpoint any mistake, and show how to fix it.";
    }
  } catch (e) {
    errorMsg.value = (e as Error)?.message ?? "Failed to attach image";
  }
}

async function onPhotoPicked(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (file) await attachImageFile(file);
}

async function onPasteImage(e: ClipboardEvent) {
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        await attachImageFile(file);
        return;
      }
    }
  }
}

async function testConnection() {
  testStatus.value = null;
  if (!cfg.endpoint.trim()) {
    testStatus.value = { ok: false, msg: "Enter an Endpoint URL first." };
    return;
  }
  if (cfg.provider !== "ollama" && !cfg.apiKey.trim()) {
    testStatus.value = { ok: false, msg: "Paste your API key first." };
    return;
  }
  testing.value = true;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (cfg.apiKey.trim()) headers["Authorization"] = `Bearer ${cfg.apiKey.trim()}`;
    const res = await fetch(cfg.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: 12,
        messages: [{ role: "user", content: "Reply with OK" }],
      }),
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status}: ${err.slice(0, 140) || res.statusText}`);
    }
    testStatus.value = { ok: true, msg: `✓ Connected successfully (${cfg.model})` };
  } catch (e) {
    testStatus.value = { ok: false, msg: `✗ ${(e as Error)?.message ?? String(e)}` };
  } finally {
    testing.value = false;
  }
}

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
  fetchedModels.value = [];
  testStatus.value = null;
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

function clearFocusedProblem() {
  focusedProblem.value = null;
  focusedFormulas.value = [];
}

function askFocused(kind: "hint" | "traps" | "full" | "twist") {
  if (!focusedProblem.value) return;
  if (kind === "full") {
    tutorMode.value = "full";
    sendMessage(
      `Walk me through the complete TUM IN2064 grading derivation for "${focusedProblem.value.title}" (${focusedProblem.value.source}), citing exact formula IDs and showing where every point is awarded.`
    );
    return;
  }
  if (kind === "hint") {
    tutorMode.value = "hint";
    sendMessage(
      `Give me ONLY a crisp Step-1 Socratic hint for "${focusedProblem.value.title}" without spoiling the final answer. Tell me which formula ID to start from and what single first transformation to compute.`
    );
    return;
  }
  if (kind === "traps") {
    sendMessage(
      `Check my current attempt (if any) on "${focusedProblem.value.title}" and list the exact TUM exam traps and notation pitfalls that cost students points on this problem.`
    );
    return;
  }
  sendMessage(
    `Create one brand-new isomorphic TUM IN2064 exam twist of "${focusedProblem.value.title}" with changed numbers or boundary condition so I can verify I truly mastered the pattern (keep the solution hidden until I reply).`
  );
}

function onAskQuestionEvent(e: Event) {
  const detail = (e as CustomEvent<{
    question: QuestionAiContext;
    linkedFormulas?: TutorFormulaContext[];
  }>).detail;
  if (!detail?.question) return;
  focusedProblem.value = detail.question;
  focusedFormulas.value = detail.linkedFormulas ?? [];
  open.value = true;
  if (!draft.value.trim()) {
    draft.value = detail.question.studentAttempt
      ? "Review my attempt above without spoiling the full solution — where did I slip, and what's my next step?"
      : "Guide me into Step 1 of this problem without giving away the final answer.";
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
    if (saved) {
      Object.assign(cfg, JSON.parse(saved));
      // Auto-migrate retired Gemini 2.5 defaults to active Gemini 4
      if (cfg.provider === "gemini" && /^gemini-2\.5-/i.test(cfg.model)) {
        cfg.model = "gemini-4-hydrogen";
      }
    }
  } catch {
    // ignore
  }
  document.addEventListener("mouseup", onSelectionChange);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("parabol-ask-question", onAskQuestionEvent);
});

onUnmounted(() => {
  document.removeEventListener("mouseup", onSelectionChange);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("parabol-ask-question", onAskQuestionEvent);
  stopStream();
});

function buildSystemPrompt(): string {
  const store = loadStore();
  const reviewedIds = Object.keys(store.reviewed);
  const wrongIds = Object.keys(store.wrongBook).filter((k) => store.wrongBook[k]);
  const noteEntries = Object.entries(store.notes).slice(0, 6);

  const formulaList = (props.context.formulas ?? [])
    .map((f) => {
      const eq = f.latex ? ` | LaTeX: $${f.latex}$` : "";
      const warn = f.watchOut ? ` | Watch out: ${f.watchOut}` : "";
      return `- ${f.id} (${f.title}, ${f.source})${eq}${warn}`;
    })
    .join("\n");
  const qList = (props.context.questions ?? [])
    .map((q) => `- [${q.id}] (${q.tier}) ${q.source}: ${q.title}`)
    .join("\n");

  const fp = focusedProblem.value;
  let focusedBlock = "";
  if (fp) {
    const linkedF = focusedFormulas.value
      .map(
        (f) =>
          `  * ${f.id} — ${f.title}: $${f.latex ?? ""}$${f.watchOut ? ` [Trap: ${f.watchOut}]` : ""}`
      )
      .join("\n");
    const rubricSteps = fp.steps
      .map((s, i) => `  ${i + 1}. ${s.label}${s.points ? ` (${s.points})` : ""}: ${s.content}`)
      .join("\n");
    const opts = fp.options
      ? fp.options
          .map(
            (o, i) =>
              `  - Option ${i + 1} [${o.correct ? "TRUE" : "FALSE"}]: ${o.text} (Why: ${o.why})`
          )
          .join("\n")
      : "";
    focusedBlock = [
      `\n=== ACTIVE FOCUSED PROBLEM (GROUND TRUTH) ===`,
      `ID: ${fp.id} | Source: ${fp.source} | Topic: ${fp.topic} | Tier: ${fp.tier}`,
      `Title: ${fp.title}`,
      fp.provenance ? `Provenance: ${fp.provenance}` : "",
      `Prompt:\n${fp.prompt}`,
      fp.givens.length ? `Extracted Givens:\n${fp.givens.map((g) => `  - ${g}`).join("\n")}` : "",
      linkedF ? `Linked Official Formulas:\n${linkedF}` : "",
      opts ? `All-or-Nothing Options (Private Teacher Key):\n${opts}` : "",
      `Official TUM Grading Steps (Private Teacher Rubric — ${tutorMode.value === "hint" ? "DO NOT DUMP VERBATIM IN HINT MODE; guide step by step!" : "You may explain completely with point breakdown"}):\n${rubricSteps}`,
      fp.traps.length ? `Known TUM Exam Traps:\n${fp.traps.map((t) => `  - ${t}`).join("\n")}` : "",
      fp.studentAttempt ? `Student's Live Attempt State:\n${fp.studentAttempt}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    `You are Parabol's Exam-Grounded Machine Learning Tutor specifically engineered for TUM IN2064 (Prof. Dr. Stephan Günnemann).`,
    `STRICT SYLLABUS & NOTATION GUARDRAIL:`,
    `- Always follow Prof. Günnemann's exact IN2064 notation and the numbered formulas provided below (F1.1–F9.5). Never silently switch conventions (e.g. keep exact regularization factors, log bases, class label conventions, and TUM All-or-Nothing grading rules).`,
    `- Stay strictly inside the TUM IN2064 syllabus (Murphy MLAPP / Bishop PRML / Boyd Convex Optimization / Goodfellow DL). If a student asks about out-of-syllabus algorithms (e.g. XGBoost, LightGBM, Transformers), politely state it is NOT tested in IN2064 and redirect to the relevant exam concept.`,
    tutorMode.value === "hint"
      ? `- ACTIVE PEDAGOGY = HINT MODE (Socratic, NO SPOILERS): Do NOT reveal the final numeric answer or full derivation upfront. Diagnose where the student is, cite the exact formula ID (e.g. F1.6), highlight the relevant exam trap, and give ONLY the next small step or guiding question — unless the student explicitly demands the full answer.`
      : `- ACTIVE PEDAGOGY = FULL SOLUTION MODE: Present a crisp, exam-ready TUM derivation step by step, citing formula IDs and noting where exam points are awarded and where students lose marks.`,
    `Style rules: Be crisp, intuition-first, and scannable. Use short paragraphs, bullet points, and LaTeX math ($...$ inline, $$...$$ display).`,
    cfg.bilingual
      ? `Language: Respond primarily in clear academic English, adding brief Chinese intuition cues (中文点拨) for tricky concepts.`
      : `Language: Respond in clear, idiomatic academic English to build the student's English ML exam fluency.`,
    `\nCurrent Page: ${props.context.pageTitle}`,
    `Module Context: ${props.context.moduleSummary}`,
    props.context.reading ? `Official Reading: ${props.context.reading}` : "",
    formulaList ? `\nModule Exact Formulas (Prof. Günnemann Conventions):\n${formulaList}` : "",
    qList ? `\nModule Problems Index:\n${qList}` : "",
    focusedBlock,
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
  const img = pendingImage.value;
  if ((!txt && !img) || streaming.value) return;
  const effectiveText =
    txt ||
    "Grade my handwritten solution strictly against the TUM IN2064 rubric: give a per-step point breakdown, pinpoint any mistake, and show one concrete fix.";
  const finalPrompt = quotedText.value
    ? `Regarding this excerpt:\n> "${quotedText.value}"\n\n${effectiveText}`
    : effectiveText;
  draft.value = "";
  quotedText.value = "";
  pendingImage.value = "";
  sendMessage(finalPrompt, img || undefined);
}

async function sendMessage(userText: string, imageUrl?: string) {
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

  const attachedImage = Boolean(imageUrl);
  trackEvent("ai_tutor_ask", {
    mode: tutorMode.value,
    provider: cfg.provider,
    has_problem: !!focusedProblem.value,
    has_image: attachedImage,
  });
  if (attachedImage) {
    trackEvent("snap_grade", {
      provider: cfg.provider,
      has_problem: !!focusedProblem.value,
    });
  }

  messages.value.push({ role: "user", content: userText, imageUrl });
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

    const wireMessages = [
      { role: "system", content: buildSystemPrompt() },
      ...messages.value.slice(0, assistantIdx).map((m) => {
        if (m.imageUrl) {
          return {
            role: m.role,
            content: [
              { type: "text", text: m.content },
              { type: "image_url", image_url: { url: m.imageUrl } },
            ],
          };
        }
        return { role: m.role, content: m.content };
      }),
    ];

    const res = await fetch(cfg.endpoint, {
      method: "POST",
      headers,
      signal: abortCtrl.signal,
      body: JSON.stringify({
        model: cfg.model,
        stream: true,
        temperature: 0.3,
        messages: wireMessages,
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
  padding: 0.52rem 1.15rem;
  font-size: 0.74rem;
  color: var(--ink-muted);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.ai-ctx-left {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  flex: 1;
}
.ctx-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ctx-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-emerald);
  flex-shrink: 0;
}
.mode-pills {
  display: inline-flex;
  background: var(--bg-subtle);
  padding: 2px;
  border-radius: 999px;
  gap: 2px;
  flex-shrink: 0;
}
.m-pill {
  border: none;
  background: transparent;
  color: var(--ink-secondary);
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  transition: background-color 140ms var(--ease-out), color 140ms var(--ease-out);
}
.m-pill.active {
  background: var(--tum-blue);
  color: #ffffff;
}

.focus-box {
  margin: 0.75rem 1.15rem 0;
  padding: 0.7rem 0.85rem;
  border-radius: 12px;
  background: var(--bg-surface);
  border: 1px solid rgba(48, 112, 179, 0.26);
  border-left: 3px solid var(--tum-blue);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.focus-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.focus-tag {
  font-family: var(--font-mono);
  font-size: 0.69rem;
  font-weight: 700;
  color: var(--tum-blue-dark);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.focus-title {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--ink-primary);
  line-height: 1.35;
}
.focus-meta {
  font-size: 0.72rem;
  color: var(--ink-muted);
}
.focus-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.2rem;
}
.f-chip {
  padding: 0.24rem 0.58rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  color: var(--ink-secondary);
  font-size: 0.72rem;
  font-weight: 600;
  transition: border-color 140ms var(--ease-out), color 140ms var(--ease-out), background-color 140ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .f-chip:hover {
    border-color: var(--tum-blue);
    color: var(--tum-blue-dark);
    background: var(--tum-blue-soft);
  }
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

.set-lbl-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.key-help-link {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--tum-blue);
}
.fetch-models-btn {
  border: none;
  background: none;
  padding: 0;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--tum-blue);
}
.fetch-models-btn:disabled {
  opacity: 0.5;
  cursor: wait;
}
.model-pill {
  font-family: var(--font-mono);
  font-size: 0.69rem;
}
.set-btns {
  display: flex;
  gap: 0.4rem;
}
.set-test {
  padding: 0.36rem 0.72rem;
  font-size: 0.76rem;
}
.test-banner {
  padding: 0.42rem 0.65rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 600;
}
.test-banner.ok {
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
}
.test-banner.bad {
  background: var(--accent-rose-soft);
  color: var(--accent-rose);
}

.f-chip-snap {
  border-color: rgba(48, 112, 179, 0.42);
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.att-bar {
  padding: 0.55rem 1.15rem;
  background: var(--bg-surface);
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  gap: 0.65rem;
}
.att-thumb {
  width: 44px;
  height: 44px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
}
.att-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.att-info strong {
  font-size: 0.78rem;
}
.att-info span {
  font-size: 0.7rem;
  color: var(--ink-muted);
}
.cam-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--bg-page);
  font-size: 1rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: border-color 140ms var(--ease-out), background-color 140ms var(--ease-out);
}
@media (hover: hover) and (pointer: fine) {
  .cam-btn:hover {
    border-color: var(--tum-blue);
    background: var(--tum-blue-soft);
  }
}
.msg-img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  margin-bottom: 0.45rem;
  border: 1px solid var(--border-subtle);
  display: block;
}
</style>
