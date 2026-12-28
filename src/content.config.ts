import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { EXAM_FIGURES } from "./data/figures";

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

const noDisplayMath = (s: string) => !s.includes("$$");

const practiceLink = z.object({
  questionId: z.string().min(1),
  part: z.string().min(1).refine(noDisplayMath, "part must not contain $$").optional(),
  label: z.string().min(1).refine(noDisplayMath, "label must not contain $$"),
  styleHint: z.string().min(1).refine(noDisplayMath, "styleHint must not contain $$").optional(),
});

const guidedStep = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "step id must be lowercase alphanumeric/hyphen"),
  question: z.string().min(1).refine(noDisplayMath, "question must not contain $$"),
  bridge: z.string().min(1).refine(noDisplayMath, "bridge must not contain $$").optional(),
  figureId: z.string().min(1).optional(),
  body: z.string().min(1),
  practice: z.array(practiceLink).min(1).max(2),
});

const examPrediction = z.object({
  title: z.string().min(1).refine(noDisplayMath, "prediction title must not contain $$"),
  whyLikely: z.string().min(1).refine(noDisplayMath, "whyLikely must not contain $$"),
  watchOut: z.string().min(1).refine(noDisplayMath, "watchOut must not contain $$"),
  questionId: z.string().min(1),
});

const lectureSection = z.object({
  id: z.string(),
  prose: z.string().optional(),
  atomRefs: z.array(z.string()).optional(),
  navLabel: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  keyIdea: z.string().optional(),
  steps: z.array(guidedStep).optional(),
  predictions: z.array(examPrediction).optional(),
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
    variantOf: z.string().min(1).optional(),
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
  }).superRefine((ch, ctx) => {
    const questionIds = new Set(ch.questions.map(q => q.id));
    ch.questions.forEach((q, index) => {
      if (q.variantOf !== undefined && (q.variantOf === q.id || !questionIds.has(q.variantOf))) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "variantOf"],
          message: "variantOf must reference another question in this chapter",
        });
      }
    });
    const usedIds = new Set([...ch.sections.map(s => s.id), ...questionIds]);
    ch.sections.forEach((sec, si) => {
      sec.steps?.forEach((step, ti) => {
        const path = ["sections", si, "steps", ti];
        if (usedIds.has(step.id)) {
          ctx.addIssue({ code: "custom", path: [...path, "id"], message: "Duplicate chapter ID: " + step.id });
        }
        usedIds.add(step.id);
        if (step.figureId !== undefined && !Object.hasOwn(EXAM_FIGURES, step.figureId)) {
          ctx.addIssue({
            code: "custom",
            path: [...path, "figureId"],
            message: "Unknown guided step figure: " + step.figureId,
          });
        }

        const seen = new Set<string>();
        step.practice.forEach((p, pi) => {
          const linkPath = [...path, "practice", pi];
          const key = JSON.stringify([p.questionId, p.part ?? ""]);
          if (seen.has(key)) {
            ctx.addIssue({ code: "custom", path: linkPath, message: "Duplicate practice question and part" });
          }
          seen.add(key);
          if (!questionIds.has(p.questionId)) {
            ctx.addIssue({
              code: "custom",
              path: [...linkPath, "questionId"],
              message: "Unknown practice question: " + p.questionId,
            });
          }
        });
      });
      sec.predictions?.forEach((pred, pi) => {
        if (!questionIds.has(pred.questionId)) {
          ctx.addIssue({
            code: "custom",
            path: ["sections", si, "predictions", pi, "questionId"],
            message: "Unknown prediction question: " + pred.questionId,
          });
        }
      });
    });
  }),
});

export const collections = { chapters };
