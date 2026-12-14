import { CH01_QUESTIONS } from "../data/ch01-knn-dt-questions";
import { FORMULAS } from "../data/formulas";
import { renderInlineMarkdown, renderLatex, renderRichText } from "./math";
import type { RenderedFormula, RenderedQuestion } from "./types";

export function getRenderedFormulas(): RenderedFormula[] {
  return FORMULAS.map((f) => ({
    id: f.id,
    moduleId: f.moduleId,
    title: f.title,
    source: f.source,
    cheatSheet: f.cheatSheet,
    latexHtml: renderLatex(f.latex, true),
    intuitionHtml: renderInlineMarkdown(f.intuition),
    watchOutHtml: f.watchOut ? renderInlineMarkdown(f.watchOut) : undefined,
  }));
}

export function getRenderedFormulaMap(): Record<string, RenderedFormula> {
  return Object.fromEntries(getRenderedFormulas().map((f) => [f.id, f]));
}

export function getRenderedCh01Questions(): RenderedQuestion[] {
  return CH01_QUESTIONS.map((q) => ({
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
  }));
}
