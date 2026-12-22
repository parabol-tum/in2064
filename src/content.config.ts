import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const propCard = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string(),
});

const equationSpotlight = z.object({
  title: z.string(),
  formulaBadge: z.string(),
  latex: z.string(),
  legend: z.array(z.string()),
});

const tableBlock = z.object({
  heading: z.string(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});

const calloutBlock = z.object({
  tone: z.enum(["neutral", "rose", "emerald", "amber"]).default("neutral"),
  title: z.string(),
  body: z.string(),
});

const lectureSection = z.object({
  id: z.string(),
  prose: z.string().optional(),
  atomRefs: z.array(z.string()).optional(),
  navLabel: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  keyIdea: z.string().optional(),
  cards: z.array(propCard).optional(),
  equation: equationSpotlight.optional(),
  labId: z
    .enum([
      "knn-playground",
      "lp-norm-explorer",
      "decision-tree-lab",
      "prob-bayes-lab",
      "ridge-bias-lab",
      "linclf-boundary-lab",
      "convex-gd-lab",
      "backprop-graph-lab",
      "svm-margin-lab",
      "pca-svd-lab",
      "gmm-em-lab",
    ])
    .optional(),
  secondaryCards: z.array(propCard).optional(),
  callout: calloutBlock.optional(),
  tables: z.array(tableBlock).optional(),
});

const questionOption = z.object({
  text: z.string(),
  correct: z.boolean(),
  why: z.string(),
  group: z.string().optional(),
  groupPoints: z.number().positive().optional(),
});

const numericCheck = z.object({
  label: z.string(),
  expected: z.number(),
  tolerance: z.number().optional(),
  displayExpected: z.string(),
  placeholder: z.string().optional(),
});

const solutionStep = z.object({
  label: z.string(),
  content: z.string(),
  points: z.string().optional(),
  figureId: z.string().optional(),
});

const question = z
  .object({
    id: z.string(),
    moduleId: z.string(),
    topic: z.string(),
    tier: z.enum(["past-exam", "textbook-exercise", "prediction"]),
    kind: z.enum(["derivation", "all-or-nothing", "numeric"]),
    difficulty: z.enum(["easy", "medium", "hard"]),
    source: z.string(),
    examYear: z.string().optional(),
    provenance: z.string().optional(),
    title: z.string().min(1),
    prompt: z.string().min(1),
    figureId: z.string().optional(),
    givens: z.array(z.string()),
    atomRefs: z.array(z.string()).min(2).max(4).optional(),
    formulaRefs: z.array(z.string()),
    options: z.array(questionOption).optional(),
    numericChecks: z.array(numericCheck).optional(),
    steps: z.array(solutionStep).min(1),
    traps: z.array(z.string()),
  })
  .refine((q) => q.kind !== "all-or-nothing" || (q.options?.length ?? 0) >= 2, {
    message: "all-or-nothing questions require at least 2 options",
  });

const chapters = defineCollection({
  loader: glob({ pattern: "ch??_*.json", base: "./data" }),
  schema: z.object({
    id: z.string(),
    number: z.string(),
    code: z.string(),
    title: z.string(),
    lead: z.string(),
    examStat: z.string(),
    reading: z.string(),
    tutorSummary: z.string(),
    sections: z.array(lectureSection),
    questions: z.array(question),
  }),
});

export const collections = { chapters };
