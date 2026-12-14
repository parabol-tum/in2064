# ML Exam Mastery — TUM IN2064

An **intuition-first, interactive visual study guide & exam-prediction platform** for **Machine Learning (IN2064, Prof. Dr. Stephan Günnemann)** at Technical University of Munich (TUM).

Built with **Astro 6 + Vue 3 Islands + Build-time KaTeX**.

## Why This Redesign?
Building on lessons from [`i2dl-exam-qa`](https://github.com/c0nsTantin77/i2dl-exam-qa), this platform solves two core study bottlenecks:
1. **Intuition-First Lectures + Interactive Visual Labs**: Every chapter starts with mental models, geometric intuition, and hands-on SVG/Canvas playgrounds (inspired by *MLU-Explain* & *labuladong* roadmaps) instead of raw formula dumps.
2. **Grounded Exam Predictions**: No generic LLM trivia. Every question belongs to one of three transparent tiers:
   - **Past Exam** (TUM IN2064 2018–2026 Exams & Repeats)
   - **Exercise & Textbook** (Official TUM Exercise Sheets + Bishop *PRML* / Murphy *MLAPP* / Boyd *Convex Optimization* / Goodfellow *DL* chapters cited in the lecture slides)
   - **Exam Prediction** (Isomorphic variants of past exams with explicit parent-problem & textbook provenance)
3. **Cheat-Sheet Linked Step-by-Step Solutions**: Reveal *Given & Signals → Formula Hints (F1.x) → Step-by-Step Derivation → Scoring Rubric & Traps*, plus strict TUM **All-or-Nothing** multiple-choice grading and **SM-2 spaced repetition**.

## Current Modules
- ✅ **Module 1: k-Nearest Neighbors & Decision Trees** — Complete 4-step lecture, 3 interactive visual labs (*kNN Decision Boundary Playground*, *$L_p$ Norm & Curse of Dimensionality Explorer*, *Decision Tree Split/Impurity & Pruning Lab*), 10 Cheat-Sheet linked formulas (`F1.1`–`F1.10`), and 18 tiered past-exam / textbook / prediction problems.
- 🗓️ **Modules 2–9** — Full TUM IN2064 Roadmap wired with prerequisites & official reading chapters (Probabilistic Inference, Linear Regression, Linear Classification, Convex Optimization, Deep Learning I & II, SVM & Kernels, Dimensionality Reduction & SVD, Clustering/GMM/EM).

## Local Development
```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # Astro + TypeScript + Vue check
npm run build    # Static production build in dist/
```

## Deploy to GitHub Pages
Push to `main` and enable **Settings → Pages → Source: GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and publishes automatically.
