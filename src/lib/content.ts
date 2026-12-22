import { getCollection, type CollectionEntry } from "astro:content";
import { z } from "astro/zod";
import atomsData from "../../data/atoms.json";
import roadmapData from "../../data/roadmap.json";
import formulasData from "../../data/formulas.json";
import updatesData from "../../data/updates.json";
import { renderInlineMarkdown, renderLatex, renderRichText } from "./math";
import type { KnowledgeAtom, RenderedAtom, FormulaCard, QuestionItem, RenderedFormula, RenderedQuestion, RoadmapModule } from "./types";

export type ChapterEntry = CollectionEntry<"chapters">;

export interface UpdateItem {
  date: string;
  text: string;
}

export const ROADMAP_MODULES = roadmapData as RoadmapModule[];
export const FORMULAS = formulasData as FormulaCard[];
export const UPDATES = updatesData as UpdateItem[];

const atom = z.object({
  id: z.string().regex(/^[MS][1-9]\d*$/),
  kind: z.enum(["theorem", "move"]),
  category: z.enum(["Linear Algebra", "Matrix Calculus", "Probability", "Proof Signals"]),
  title: z.string().min(1),
  trigger: z.string().min(1).optional(),
  latex: z.string().min(1).optional(),
  plainEnglish: z.string().min(1),
  microExample: z.string().min(1),
  usedIn: z.array(z.string().regex(/^Module 0\d$/)).min(1),
}).refine((a) => a.kind === "move"
  ? a.id.startsWith("S") && a.category === "Proof Signals" && !!a.trigger
  : a.id.startsWith("M") && a.category !== "Proof Signals" && !!a.latex);

export const ATOMS: KnowledgeAtom[] = z.array(atom)
  .refine((items) => ["M", "S"].every((prefix) => {
    const group = items.filter((a) => a.id.startsWith(prefix));
    return group.length > 0 && group.every((a, i) => a.id === `${prefix}${i + 1}`);
  }), "Theorem and proof move IDs must be consecutive from M1 and S1")
  .parse(atomsData);

export function renderAtoms(list: KnowledgeAtom[] = ATOMS): RenderedAtom[] {
  return list.map((a) => ({
    ...a,
    titleHtml: renderInlineMarkdown(a.title),
    triggerHtml: a.trigger && renderInlineMarkdown(a.trigger),
    latexHtml: a.latex && renderLatex(a.latex, true),
    plainHtml: renderInlineMarkdown(a.plainEnglish),
    exampleHtml: renderInlineMarkdown(a.microExample),
  }));
}

export function renderAtomMap(list: KnowledgeAtom[] = ATOMS): Record<string, RenderedAtom> {
  return Object.fromEntries(renderAtoms(list).map((a) => [a.id, a]));
}

export async function getAllChapters(): Promise<ChapterEntry[]> {
  const entries = await getCollection("chapters");
  const ids = new Set(ATOMS.map((a) => a.id));
  for (const { data } of entries) {
    for (const item of [...data.sections, ...data.questions]) {
      for (const id of item.atomRefs ?? []) {
        if (!ids.has(id)) throw new Error(`Unknown atom ${id} in ${item.id}`);
      }
    }
  }
  return entries.sort((a, b) => a.data.number.localeCompare(b.data.number));
}

export function renderFormulas(list: FormulaCard[] = FORMULAS): RenderedFormula[] {
  return list.map((f) => ({
    id: f.id,
    moduleId: f.moduleId,
    title: f.title,
    latex: f.latex,
    intuition: f.intuition,
    watchOut: f.watchOut,
    source: f.source,
    cheatSheet: f.cheatSheet,
    latexHtml: renderLatex(f.latex, true),
    intuitionHtml: renderInlineMarkdown(f.intuition),
    watchOutHtml: f.watchOut ? renderInlineMarkdown(f.watchOut) : undefined,
  }));
}

export function renderFormulaMap(list: FormulaCard[] = FORMULAS): Record<string, RenderedFormula> {
  return Object.fromEntries(renderFormulas(list).map((f) => [f.id, f]));
}

export function renderQuestions(list: QuestionItem[]): RenderedQuestion[] {
  return list.map((q) => ({
    id: q.id,
    moduleId: q.moduleId,
    topic: q.topic,
    tier: q.tier,
    kind: q.kind,
    difficulty: q.difficulty,
    source: q.source,
    examYear: q.examYear,
    provenance: q.provenance,
    title: q.title,
    titleHtml: renderInlineMarkdown(q.title),
    figureId: q.figureId,
    atomRefs: q.atomRefs,
    formulaRefs: q.formulaRefs,
    numericChecks: q.numericChecks,
    promptHtml: renderRichText(q.prompt),
    givensHtml: q.givens.map((g) => renderInlineMarkdown(g)),
    options: q.options?.map((o) => ({
      textHtml: renderInlineMarkdown(o.text),
      correct: o.correct,
      whyHtml: renderInlineMarkdown(o.why),
      group: o.group,
      groupPoints: o.groupPoints,
    })),
    steps: q.steps.map((s) => ({
      label: s.label,
      points: s.points,
      figureId: s.figureId,
      contentHtml: renderRichText(s.content),
    })),
    trapsHtml: q.traps.map((t) => renderInlineMarkdown(t)),
    raw: {
      id: q.id,
      source: q.source,
      tier: q.tier,
      topic: q.topic,
      difficulty: q.difficulty,
      title: q.title,
      provenance: q.provenance,
      prompt: q.prompt,
      givens: q.givens,
      formulaRefs: q.formulaRefs,
      options: q.options,
      steps: q.steps,
      traps: q.traps,
    },
  }));
}

export async function getAllRenderedQuestions(): Promise<RenderedQuestion[]> {
  const chapters = await getAllChapters();
  return chapters.flatMap((c) => renderQuestions(c.data.questions as QuestionItem[]));
}
