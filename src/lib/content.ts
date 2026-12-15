import { getCollection, type CollectionEntry } from "astro:content";
import roadmapData from "../../data/roadmap.json";
import formulasData from "../../data/formulas.json";
import updatesData from "../../data/updates.json";
import { renderInlineMarkdown, renderLatex, renderRichText } from "./math";
import type { FormulaCard, QuestionItem, RenderedFormula, RenderedQuestion, RoadmapModule } from "./types";

export type ChapterEntry = CollectionEntry<"chapters">;

export interface UpdateItem {
  date: string;
  text: string;
}

export const ROADMAP_MODULES = roadmapData as RoadmapModule[];
export const FORMULAS = formulasData as FormulaCard[];
export const UPDATES = updatesData as UpdateItem[];

export async function getAllChapters(): Promise<ChapterEntry[]> {
  const entries = await getCollection("chapters");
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
    formulaRefs: q.formulaRefs,
    numericChecks: q.numericChecks,
    promptHtml: renderRichText(q.prompt),
    givensHtml: q.givens.map((g) => renderInlineMarkdown(g)),
    options: q.options?.map((o) => ({
      textHtml: renderInlineMarkdown(o.text),
      correct: o.correct,
      whyHtml: renderInlineMarkdown(o.why),
    })),
    steps: q.steps.map((s) => ({
      label: s.label,
      points: s.points,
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
