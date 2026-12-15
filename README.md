# ML Exam Mastery — TUM IN2064

An **intuition-first, interactive visual study & exam-mastery platform** for **Machine Learning (IN2064, Prof. Dr. Stephan Günnemann)** at Technical University of Munich (TUM).

Built with **Astro 6 + Vue 3 Islands + Build-time KaTeX**, featuring **100% decoupled JSON content**, **Firebase live online presence & Google cloud sync**, **official TUM branding**, **mobile-first study ergonomics**, and a **bring-your-own DeepSeek / Qwen / Ollama AI Tutor**.

🔗 **Live (after GitHub Pages deploy):** https://c0nsTantin77.github.io/ml-exam-qa/

---

## Contents
- **10-Module TUM IN2064 Learning Roadmap** mapped to official lecture reading chapters (Murphy *MLAPP*, Bishop *PRML*, Boyd *Convex Optimization*, Goodfellow *Deep Learning*).
- **Module 01 · k-Nearest Neighbors & Decision Trees** *(Live)*:
  - **4 intuition-first lecture sections** with Key Idea anchors and zero raw formula walls.
  - **3 interactive visual labs**: *k-NN Decision Boundary & Feature Scaling Playground*, *Lₚ Unit Ball Nesting & Curse of Dimensionality*, and *Decision Tree Splitting, Impurity Concavity & Diagonal Staircase Lab*.
  - **10 numbered Cheat-Sheet formulas** (`F1.1`–`F1.10`) cross-linked to every exam problem that uses them.
  - **14 tiered practice problems**: 8 authentic **2018–2026 TUM Past Exams**, 3 **Bishop PRML & Exercise Sheet 2** source problems, and 3 **grounded Exam Predictions** with explicit mother-problem provenance.

---

## Features
- **Decoupled Content Architecture (`data/*.json` + Zod)**: Every lecture section, formula, roadmap module, changelog entry, and exam question lives in pure JSON under `data/`, validated at build time by `src/content.config.ts`. Editing questions or adding Module 02 (`data/ch02_*.json`) never touches Astro or Vue layout code.
- **Step-by-Step Exam Scaffolding**: Progressive active recall (`1. Givens → 2. Linked Formula Hints → 3. Step-by-Step Solution → 4. Exam Traps`), interactive fraction/decimal numeric self-checks, and strict TUM **All-or-Nothing** multiple-choice grading.
- **Live Online Presence & Cloud Sync (Firebase)**:
  - Live `"students studying right now"` indicator powered by Firebase Realtime Database (`/presence` with heartbeat + `onDisconnect` cleanup).
  - Optional **Google Sign-In** syncs reviewed problems, Wrong Book, SM-2 schedules, and personal notes across phone & desktop under an isolated `users/{uid}.mlProgress` field (safe to coexist with `i2dl-exam-qa` on the same Firebase account).
  - **Portable by design**: localStorage-first with 1-click JSON export/import backup.
- **Open-Model AI Tutor Agent (DeepSeek / Qwen / OpenRouter / Ollama)**:
  - Highlight any sentence or formula to float a context-aware **Ask AI** pill.
  - Auto-injects the active chapter's summary, formulas, questions, and your local browser study progress/Wrong Book.
  - Streams responses with live KaTeX math rendering and 4 exam-prep skills (*Intuitive Walkthrough*, *Plan Next Study Step*, *Visual Diagram Breakdown*, *Distill Cheat Sheet*).
- **TUM Identity & Mobile-First Ergonomics**: Official TUM Blue (`#3070b3`) and TUM logo mark paired with a calm editorial layout, sticky mobile bottom dock (`Learn` / `Practice` / `Formulas`), `16px` inputs (no iOS auto-zoom), and `44px+` quiz tap targets.

---

## Recent updates
- **2026-12-15** — 🧱 **Content decoupling, Firebase live presence & TUM mobile UX**: moved all chapter lectures, formulas, roadmap modules, and exam questions into Zod-validated JSON under `data/` (`src/pages/chapters/[id].astro` renders dynamically); wired up Firebase RTDB live presence and Google cloud sync (`users/{uid}.mlProgress`); added official TUM logo & TUM Blue accents, Recent Updates panel, and a thumb-friendly mobile bottom dock.
- **2026-12-15** — 🤖 **Open-model AI Tutor Agent**: added a slide-over AI Tutor supporting DeepSeek, Qwen (DashScope), OpenRouter free models, and keyless local Ollama, complete with highlight-to-ask selection pills, live KaTeX streaming, and progress-aware study skills.
- **2026-12-15** — ✨ **Calm editorial redesign & inline KaTeX fix**: split Module 01 into focused *Learn & Labs / Practice / Formulas* views, eliminated inline math line-break bugs across all pages, and added 5-second *Key Idea* anchors.
- **2026-12-14** — 🚀 **Initial launch**: scaffolded Astro 6 + Vue 3 + build-time KaTeX architecture with the 10-module TUM IN2064 Roadmap, Formula Cheat Sheet Hub (`F1.1`–`F1.10`), SM-2 Flashcard Review, and Module 01 (*k-NN & Decision Trees*) with 3 interactive visual labs and 14 tiered exam/textbook/prediction problems.

---

## Editing Content (Without Touching UI Code)
All course content is strictly decoupled in `data/`:
- `data/ch01_knn_dt.json` — Module 01 lecture sections + tiered questions (add `data/ch02_*.json` to auto-generate `/chapters/ch02-*`)
- `data/formulas.json` — Numbered formulas (`F1.1`–`F1.10`, etc.)
- `data/roadmap.json` — 10-module syllabus roadmap & reading material mapping
- `data/updates.json` — Homepage Recent Updates changelog

Run `npm run check` to validate every JSON file against the Zod schema in `src/content.config.ts`.

---

## Local Development & Deployment
```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # Astro + TypeScript + Zod content validation
npm run build    # Static production build in dist/
```

Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. The workflow in `.github/workflows/deploy.yml` typechecks, builds with `GITHUB_PAGES=true`, and deploys automatically.
