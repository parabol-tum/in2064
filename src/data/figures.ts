import { url } from "../lib/paths";
import { FIGURES_CH01 } from "./figures_ch01";
import { FIGURES_CH04_05 } from "./figures_ch04_05";
import { FIGURES_CH06_07 } from "./figures_ch06_07";
import { FIGURES_CH08_09 } from "./figures_ch08_09";
import { FIGURES_TEACH } from "./figures_teach";

function sheetPlot(name: string, alt: string, width = 420) {
  const src = url(`/assets/exercises/${name}.png`);
  return `<a href="${src}" target="_blank" rel="noopener" style="display:block;width:100%;max-width:${width}px;margin:auto">
    <img loading="lazy" src="${src}" alt="${alt}" style="display:block;width:100%;height:auto;border-radius:6px;background:#fff" />
  </a>`;
}

function pdfFig(name: string, alt: string, width = 560) {
  const src = url(`/assets/pdf-figs/${name}.png`);
  return `<a href="${src}" target="_blank" rel="noopener" style="display:block;width:100%;max-width:${width}px;margin:auto">
    <img loading="lazy" src="${src}" alt="${alt}" style="display:block;width:100%;height:auto;border-radius:6px;background:#fff" />
  </a>`;
}

// Verbatim unmodified original figures cropped directly from TUM IN2064 exam & exercise PDFs.
const PDF_EXAM_FIGURES: Record<string, string> = {
  // Exercise 02 (Ch01)
  "fig-ex02-loo": pdfFig("ex02-loo", "Original Exercise 02 Problem 1 plot of points A to F", 440),
  "fig-ex02-balls": pdfFig("ex02-balls", "Original Exercise 02 Problem 1 L1 and L2 unit balls", 260),
  "fig-ex02-stump": pdfFig("ex02-stump", "Original Exercise 02 Problem 4 scatter plot with diagonal boundary", 360),
  "fig-ex02-depth3": pdfFig("ex02-depth3", "Original Exercise 02 Problem 4 depth-3 decision tree boundary", 360),
  "fig-ex02-games": pdfFig("ex02-games", "Original Exercise 02 Problem 5 Split 1 decision tree on x3", 220),
  "fig-ex02-order": pdfFig("ex02-order", "Original Exercise 02 Problem 8 L1 and L2 unit ball counterexample", 300),

  // Ch01 Past Exams
  "fig-r26-knn": pdfFig("r26-knn", "Original Retake 2026 Problem 1 weighted k-NN 2D grid", 400),
  "fig-e25-dt": pdfFig("e25-dt", "Original Exam 2025 Problem 1 decision tree boundary", 380),
  "fig-e24-plots": pdfFig("e24-plots", "Original Exam 2024 Problem 1 four 1D regressor plots", 620),
  "fig-r23-pruning": `<div style="display:flex;flex-direction:column;gap:12px;width:100%">
    ${pdfFig("r23-pruning-tree", "Original Retake 2023 Problem 1 decision tree with leaf counts", 600)}
    ${pdfFig("r23-pruning-val", "Original Retake 2023 Problem 1 validation dataset plot", 380)}
  </div>`,
  "fig-r22-gini": pdfFig("r22-gini", "Original Retake 2022 Problem 1 dataset and decision tree", 580),

  // Ch04 & Ch05 Past Exams & Exercises
  "fig-e24-sine": pdfFig("e24-sine", "Original Exam 2024 Problem 3 two-class sine dataset", 600),
  "fig-e24-taylor": `<div style="display:flex;flex-direction:column;gap:12px;width:100%">
    ${pdfFig("e24-taylor-f", "Original Exam 2024 Problem 4 function f(x)", 360)}
    ${pdfFig("e24-taylor-grid", "Original Exam 2024 Problem 4 Taylor expansions at x0 = -0.6, 0, 0.7", 660)}
  </div>`,
  "fig-ex06-convex-hull": pdfFig("ex06-convex-hull", "Original Exercise 06 Problem 7 convex hull figure", 340),
  "fig-ex06-partition": pdfFig("ex06-partition", "Original Exercise 06 Problem 7 union of 5 convex sets figure", 340),

  // Ch07 SVM & Kernels
  "fig-ex09-margin-solutions": pdfFig("ex09-margin-solutions", "Original Exercise 09 Problem 3 quadratic-kernel SVM boundaries for C=10^10 and C=10^-10", 620),
  "fig-e24-xor": pdfFig("e24-xor", "Original Exam 2024 Problem 6 four-point XOR dataset", 320),

  // Ch08 Dimensionality Reduction
  "fig-e22-camera": pdfFig("e22-camera", "Original Exam 2022 Problem 8 Monday/Tuesday bacteria camera setup", 600),
  "fig-r22-spheres": pdfFig("r22-spheres", "Original Retake 2022 Problem 8 PCA and t-SNE projections (1), (2), (3)", 680),

  // Ch09 Clustering & GMM
  "fig-ex12-result": pdfFig("ex12-result", "Original Exercise 12 Problem 8 K-Means convergence in 1 iteration", 480),
  "fig-ex12-blank": pdfFig("ex12-blank", "Original Exercise 12 Problem 8 Figure 2 blank grid", 480),
  "fig-ex12-restart": pdfFig("ex12-restart", "Original Exercise 12 Problem 8 slower restart initialization", 480),
  "fig-e25-triangles": pdfFig("e25-triangles", "Original Exam 2025 Problem 9 two 2-component GMM sketch panels", 680),
  "fig-e25-ellipses": pdfFig("e25-ellipses", "Original Exam 2025 Problem 9 two possible EM optima ellipses", 680),
  "fig-e23-covariance": pdfFig("e23-covariance", "Original Exam 2023 Problem 9 three GMM covariance clustering plots", 660),
  "fig-r23-densities": pdfFig("r23-densities", "Original Retake 2023 Problem 9 three 1D GMM density plots", 660),
  "fig-e22-training": pdfFig("e22-training", "Original Exam 2022 Problem 9 2D training dataset", 380),
  "fig-e22-centers": pdfFig("e22-centers", "Original Exam 2022 Problem 9 globally optimal k-means centers", 340),
  "fig-e22-test": pdfFig("e22-test", "Original Exam 2022 Problem 9 new test point inference plot", 380),
  "fig-r22-clusters": pdfFig("r22-clusters", "Original Retake 2022 Problem 9 three 2D cluster datasets with 4-sigma ellipses", 680),
  "fig-r22-voronoi": pdfFig("r22-voronoi", "Original Retake 2022 Problem 9 optimal K-Means Voronoi boundaries", 680),
};

export const EXAM_FIGURES: Record<string, string> = {
  "fig-ex05-classes": sheetPlot("classes", "Crosses and circles on four alternating arcs of the unit circle", 310),
  "fig-ex06-region": sheetPlot("region", "Shaded square with triangular extensions on each side"),
  "fig-ex09-margin": sheetPlot("margin", "Crosses above and to the left of a cloud of dots, with three isolated crosses near the dots"),
  "fig-ex11-graph": `<div style="width:100%">
    ${sheetPlot("points", "Thirteen observations plotted in the plane", 340)}
    ${sheetPlot("graphs", "Eight candidate similarity matrices, a through h. Open for full resolution.", 780)}
  </div>`,
  "fig-ex12-grid": sheetPlot("grid", "Two rows of seven points. The fourth and fifth points of the upper row are circled."),
  // Keep teaching SVGs & notebook/textbook diagrams from chapter files:
  ...FIGURES_CH01,
  ...FIGURES_CH04_05,
  ...FIGURES_CH06_07,
  ...FIGURES_CH08_09,
  ...FIGURES_TEACH,
  // Override ALL PDF-sourced exam & exercise figures with exact unmodified PDF crops:
  ...PDF_EXAM_FIGURES,
};
