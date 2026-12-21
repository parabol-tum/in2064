<p align="left">
  <img src="public/assets/parabol-logo.svg" width="56" height="56" alt="Parabol logo" />
</p>

# Parabol · TUM IN2064 Machine Learning

An **intuition-first, interactive visual study & exam-mastery studio** for **Machine Learning (IN2064, Prof. Dr. Stephan Günnemann)** at Technical University of Munich (TUM Garching) — named after the iconic twin *Parabolrutsche* slides of the TUM MI Building and the convex quadratic parabola at the heart of optimization.

Built with **Astro 6 + Vue 3 Islands + Build-time KaTeX**, featuring **100% decoupled Zod-validated JSON content**, **all 9 TUM IN2064 exam modules**, **11 interactive visual labs**, **Firebase live online presence & Google cloud sync**, **official TUM branding**, **mobile-first study ergonomics**, and an **Exam-Grounded AI Tutor** (DeepSeek / Qwen / Gemini / OpenRouter / local Ollama).

🔗 **Live (GitHub Organization Pages):** https://parabol-tum.github.io/in2064/

---

## Contents
**71 curated problems**, **50 numbered formulas (`F1.1`–`F9.5`)**, and **11 interactive visual labs** covering every exam slot (Problems 1–9) of TUM IN2064:

| Module | Topic | Visual Labs | Formulas | Problems |
| :--- | :--- | :---: | :---: | :---: |
| **01** | k-Nearest Neighbors & Decision Trees | 3 | `F1.1–F1.10` | 15 |
| **02** | Probabilistic Inference (MLE, MAP, Bayes) | 1 | `F2.1–F2.5` | 7 |
| **03** | Linear Regression, Ridge & Bias–Variance | 1 | `F3.1–F3.5` | 7 |
| **04** | Linear Classification (LDA/QDA & Logistic) | 1 | `F4.1–F4.5` | 7 |
| **05** | Convex Optimization & Gradient Descent | 1 | `F5.1–F5.5` | 7 |
| **06** | Deep Learning I & II (Backprop, CNNs, LayerNorm) | 1 | `F6.1–F6.5` | 7 |
| **07** | Support Vector Machines & Kernels | 1 | `F7.1–F7.5` | 7 |
| **08** | Dimensionality Reduction, PCA & SVD | 1 | `F8.1–F8.5` | 7 |
| **09** | Clustering, K-Means, GMMs & EM Algorithm | 1 | `F9.1–F9.5` | 7 |

---

## Features
- **Decoupled Content Architecture (`data/*.json` + Zod)**: Every lecture section, formula, roadmap module, changelog entry, and exam question lives in pure JSON under `data/`, validated at build time by `src/content.config.ts`. Editing questions or adding new past exams never touches Astro or Vue layout code.
- **Instant Site-Wide Search (`/` or `Ctrl+K`)**: Search across all 9 modules, 50 formulas, and 71 problems with live highlighted matches.
- **Past Exams Browser (`/exams`)**: Practice full TUM IN2064 exams year by year (`2018–2026` Exams & Retakes) with per-paper review progress bars.
- **Step-by-Step Exam Scaffolding & Review/Test Mode**: Toggle **Test Mode** (active recall) vs **Review All**, check numeric fractions/decimals and strict TUM **All-or-Nothing** multiple choice, and unlock `1. Givens → 2. Linked Formula Hints → 3. Step-by-Step Solution → 4. Exam Traps`.
- **Live Online Presence & Cloud Sync (Firebase)**:
  - Live `"students studying right now"` strip powered by Firebase Realtime Database (`/presence`).
  - Optional **Google Sign-In** syncs reviewed problems, Wrong Book, flashcard review schedules, and personal notes across phone & desktop under an isolated `users/{uid}.mlProgress` field (safe to coexist with `i2dl-exam-qa` on the same Firebase project).
  - Portable JSON export/import backup + guarded Reset Progress on the Review page.
- **120-Minute TUM Mock Exam Simulator (`/simulator`) & Shareable PNG Readiness Card**:
  - Practice timed 9-problem full mock papers (Slots 1–9), authentic past-exam papers, 45-min hard sprints, or Wrong-Book rescue drills with hints locked until submission.
  - Auto-grades TUM All-or-Nothing and Numeric problems, provides 1-tap TUM rubric self-grading for derivations, estimates your Bavarian `1.0–5.0` grade, and exports a high-res PNG Readiness Card for your study group.
- **Wrong-Book A4 Cheat Sheet Builder (`/cheatsheet`)**:
  - Filter all 50 formulas by *Essential*, *Linked to My Wrong Book*, or custom pinned selections, auto-pin missed formulas in 1 click, and print directly into a compact 2-column A4 exam crib sheet.
- **Exam-Grounded & Snap-to-Grade AI Tutor (Gemini / DeepSeek / Qwen / OpenRouter / Ollama)**:
  - Click **`✦ Ask AI`** on any question or flashcard to inject its **complete prompt, exact Prof. Günnemann formulas (`F1.1–F9.5`), TUM grading steps & points, exam traps, and your live wrong attempt** — zero copy-pasting or screenshots.
  - **📷 Snap & Grade Handwritten Solutions**: snap a photo or `Ctrl+V` paste an iPad/paper derivation and grade it line-by-line against the TUM rubric using **Gemini 2.5 Flash / Pro** or **Qwen-VL**.
  - Quick model picker chips (`2.5 Flash`, `2.5 Pro`, `DeepSeek-R1`, `Qwen-VL`), 1-click **Test Connection**, **Hint Mode** (Socratic, no spoilers) vs **Full Solution** toggle, plus a ready-to-deploy **Cloudflare Worker proxy** (`workers/parabol-ai-proxy/`) for launching a paid *Parabol Pass*.
- **TUM Identity & Mobile-First Ergonomics**: Inline official TUM Blue (`#3070b3`) logo mark, calm editorial layout, sticky mobile bottom dock (`Learn` / `Practice` / `Formulas`), Back-to-Top button, `16px` inputs (no iOS zoom), and `44px+` quiz tap targets.

---

## Recent updates
- **2026-12-16** — 📷 **Snap & Grade Multimodal AI Tutor, Quick Model Picker & Parabol Proxy**: added camera/upload/`Ctrl+V` paste handwritten solution grading against TUM rubrics (works directly with Gemini 2.5 Flash/Pro & Qwen-VL), per-provider quick model chips (`gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-2.5-flash-lite`, `gemini-3-flash-preview`, `deepseek-reasoner`, `qwen-vl-max`), 1-click API **Test Connection**, removed homepage changelog clutter, wired all 4 TUM courses (`IN2064`, `I2DL`, `3DCV`, `FoFM`) into the topbar switcher & Parabol Hub, and added the serverless `workers/parabol-ai-proxy/` scaffold.
- **2026-12-15** — 📐 **Parabol Flagship Release (`parabol-tum.github.io/in2064`)**: designed the geometric Parabol SVG logo & multi-course header switcher; built the **120-Minute TUM Mock Exam Simulator (`/simulator`)** with Bavarian `1.0–5.0` grade estimation & downloadable PNG Readiness Cards; upgraded `/cheatsheet` with a **Wrong-Book A4 Crib Sheet Builder**; upgraded the AI Tutor with 1-click per-problem **`✦ Ask AI`** (exact Prof. Günnemann formulas, rubrics, traps & live attempts), Socratic **Hint Mode**, and a built-in **Gemini** preset; fixed GMM lab numerical underflow & GD/QDA lab polish.
- **2026-12-15** — 🔍 **Astro 6.3 full-site audit & UX polish**: disabled Astro dev toolbar, removed redundant LIVE badges, renamed SM-2 jargon to *Flashcards & Review*, fixed a flashcard deck index-skip bug when rating Due/Wrong cards, made AI Tutor skills dynamic across Modules 01–09, fixed search highlight entity escaping, added 1-tap `Open →` Roadmap links, and added `scroll-margin-top` for deep-linked questions & formulas.
- **2026-12-15** — 🎓 **Full TUM IN2064 syllabus complete (Modules 01–09)**: authored Modules 02–09 from 2022–2026 real TUM past exams & official textbooks (71 problems total, 50 numbered formulas `F1.1–F9.5`, 11 interactive visual labs); added site-wide instant search (`/` or `Ctrl+K`), Past Exams browser (`/exams`), Review/Test toggle, homepage progress tracker, and fixed inline TUM SVG logo + external `chapter.css`.
- **2026-12-15** — 🧱 **Content decoupling, Firebase live presence & TUM mobile UX**: moved all chapter lectures, formulas, roadmap modules, and exam questions into Zod-validated JSON under `data/` (`src/pages/chapters/[id].astro` renders dynamically); wired Firebase RTDB live presence and Google cloud sync (`users/{uid}.mlProgress`); added official TUM branding and a thumb-friendly mobile bottom dock.
- **2026-12-15** — 🤖 **Open-model AI Tutor Agent**: added a slide-over AI Tutor supporting DeepSeek, Qwen (DashScope), OpenRouter free models, and keyless local Ollama, complete with highlight-to-ask selection pills, live KaTeX streaming, and progress-aware study skills.
- **2026-12-15** — ✨ **Calm editorial redesign & inline KaTeX fix**: split chapters into focused *Learn & Labs / Practice / Formulas* views, eliminated inline math line-break bugs across all pages, and added 5-second *Key Idea* anchors.
- **2026-12-14** — 🚀 **Initial launch**: scaffolded Astro 6 + Vue 3 + build-time KaTeX architecture with the 10-module Roadmap, Formula Cheat Sheet Hub, Anki-style Flashcards & Review, and Module 01 (*k-NN & Decision Trees*).

---

## Editing Content (Without Touching UI Code)
All course content is decoupled in `data/`:
- `data/ch01_knn_dt.json` … `data/ch09_cluster.json` — Chapter lecture sections + tiered questions
- `data/formulas.json` — Numbered formulas (`F1.1`–`F9.5`)
- `data/roadmap.json` — 10-module syllabus roadmap & reading material mapping
- `data/updates.json` — Homepage Recent Updates changelog

Run `npm run check` to validate every JSON file against the Zod schema in `src/content.config.ts`.

---

## Analytics Setup (Dual-Track A + B)
Analytics is configured in `src/lib/config.ts` under `APP_CONFIG.analytics` (both keys default to `""`, so zero external analytics requests fire out of the box):

- **Track A — Cloudflare Web Analytics (`cloudflareToken`)**: Cookieless, GDPR & German § 25 TDDDG exempt (no consent banner required). Create one site for `parabol-tum.github.io` in Cloudflare Web Analytics and paste the token into `APP_CONFIG.analytics.cloudflareToken` (and uncomment the matching `<script>` block in `parabol-hub/index.html`) to aggregate traffic across all Parabol studios.
- **Track B — Google Analytics 4 (`ga4MeasurementId`, e.g. `G-XXXXXXXXXX`)**: Strictly opt-in under German § 25 TDDDG & Google Consent Mode v2. When populated, visitors see a calm, equal-prominence `Reject / Accept` banner and can update consent anytime via **Privacy** in the footer; `gtag.js` and cookies are never loaded unless explicitly accepted.

---

## Local Development & Deployment
```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # Astro + TypeScript + Zod content validation
npm run build    # Static production build in dist/
```

Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. The workflow in `.github/workflows/deploy.yml` typechecks, builds with `GITHUB_PAGES=true`, and deploys automatically.
