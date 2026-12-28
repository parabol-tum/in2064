export type ModuleStatus = "ready" | "upcoming";
export type Difficulty = "foundation" | "core" | "advanced";
export type QuestionTier = "past-exam" | "textbook-exercise" | "prediction";
export type QuestionKind = "derivation" | "all-or-nothing" | "numeric";
export type CheatSheetPriority = "essential" | "helpful" | "derive";

export interface ReadingMaterial {
  book: string;
  chapters: string;
  role: "Main" | "Extra";
}

export interface RoadmapConcept {
  concept: string;
  whyItMatters: string;
}

export interface RoadmapModule {
  id: string;
  number: string;
  code: string;
  title: string;
  shortTitle: string;
  status: ModuleStatus;
  difficulty: Difficulty;
  examSlot: string;
  examFrequency: string;
  prerequisites: string[];
  summary: string;
  visualLabs: string[];
  readingMaterials: ReadingMaterial[];
  keyPatterns: string[];
  coreConcepts?: RoadmapConcept[];
  route?: string;
}

export interface KnowledgeAtom {
  id: string;
  kind: "theorem" | "move";
  category: "Linear Algebra" | "Matrix Calculus" | "Probability" | "Proof Signals";
  trigger?: string;
  title: string;
  latex?: string;
  plainEnglish: string;
  microExample: string;
  usedIn: string[];
}

export interface RenderedAtom extends KnowledgeAtom {
  titleHtml: string;
  triggerHtml?: string;
  latexHtml?: string;
  plainHtml: string;
  exampleHtml: string;
}

export interface FormulaCard {
  id: string;
  moduleId: string;
  title: string;
  latex: string;
  intuition: string;
  source: string;
  cheatSheet: CheatSheetPriority;
  watchOut?: string;
}

export interface QuestionOption {
  text: string;
  correct: boolean;
  why: string;
  group?: string;
  groupPoints?: number;
}

export interface NumericCheck {
  label: string;
  expected: number;
  tolerance?: number;
  displayExpected: string;
  placeholder?: string;
}

export interface SolutionStep {
  label: string;
  content: string;
  points?: string;
  figureId?: string;
}

export interface QuestionItem {
  id: string;
  moduleId: string;
  topic: string;
  tier: QuestionTier;
  kind: QuestionKind;
  difficulty: "easy" | "medium" | "hard";
  source: string;
  examYear?: string;
  variantOf?: string;
  provenance?: string;
  title: string;
  prompt: string;
  figureId?: string;
  givens: string[];
  atomRefs?: string[];
  formulaRefs: string[];
  options?: QuestionOption[];
  numericChecks?: NumericCheck[];
  steps: SolutionStep[];
  traps: string[];
}

export interface QuestionAiContext {
  id: string;
  source: string;
  tier: QuestionTier;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  title: string;
  provenance?: string;
  prompt: string;
  givens: string[];
  formulaRefs: string[];
  options?: QuestionOption[];
  steps: SolutionStep[];
  traps: string[];
  studentAttempt?: string;
}

export interface RenderedQuestion extends Omit<QuestionItem, "prompt" | "options" | "steps" | "givens" | "traps"> {
  titleHtml: string;
  promptHtml: string;
  givensHtml: string[];
  options?: { textHtml: string; correct: boolean; whyHtml: string; group?: string; groupPoints?: number }[];
  steps: { label: string; contentHtml: string; points?: string; figureId?: string }[];
  trapsHtml: string[];
  raw: QuestionAiContext;
}

export interface RenderedFormula extends FormulaCard {
  latexHtml: string;
  intuitionHtml: string;
  watchOutHtml?: string;
}
