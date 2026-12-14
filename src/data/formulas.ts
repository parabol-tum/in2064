import type { FormulaCard } from "../lib/types";

export const FORMULAS: FormulaCard[] = [
  {
    id: "F1.1",
    moduleId: "ch01-knn-dt",
    title: "Lp (Minkowski) Distance & Norm Ordering",
    latex: String.raw`d_p(\mathbf{x}, \mathbf{y}) = \|\mathbf{x}-\mathbf{y}\|_p = \left(\sum_{j=1}^D |x_j - y_j|^p\right)^{1/p}, \quad d_\infty(\mathbf{x}, \mathbf{y}) = \max_{j=1,\dots,D} |x_j - y_j|`,
    intuition:
      "Measures distance in different geometries: $L_1$ moves along grid streets (diamond ball), $L_2$ is straight-line Euclidean (circle ball), $L_\\infty$ only cares about the single worst coordinate difference (square ball). For every pair of points, **$d_\\infty \\le d_2 \\le d_1$** always holds, so unit balls nest $B_1 \\subset B_2 \\subset B_\\infty$.",
    source: "Lecture 2a (kNN) · Slide 16 · Ex 02 P1 & P7",
    cheatSheet: "essential",
    watchOut:
      "Smaller distance value does NOT guarantee the same nearest neighbor! Because $L_1$ penalizes diagonal moves while $L_2$ rewards them, a point's nearest neighbor can flip between $L_1$, $L_2$, and $L_\\infty$ (see Ex 02 P8 & Retake 2026 P1).",
  },
  {
    id: "F1.2",
    moduleId: "ch01-knn-dt",
    title: "Unweighted & Distance-Weighted kNN Classification",
    latex: String.raw`\hat{y}(\mathbf{x}) = \arg\max_{c \in \mathcal{C}} \frac{1}{Z} \sum_{i \in N_k(\mathbf{x})} w_i\,\mathbb{I}(y_i = c), \quad Z = \sum_{i \in N_k(\mathbf{x})} w_i`,
    intuition:
      "Unweighted kNN sets $w_i = 1$ ($Z = k$), taking a simple majority vote (mode). Inverse-distance weighted kNN sets $w_i = 1 / d(\mathbf{x}, \mathbf{x}_i)$, letting closer neighbors dominate the vote.",
    source: "Lecture 2a (kNN) · Slides 6 & 8 · Retake 2026 P1",
    cheatSheet: "essential",
    watchOut:
      "If $d(\\mathbf{x}, \\mathbf{x}_i) \\to 0$, $w_i = 1/d \\to \\infty$, so a single adversary placed arbitrarily close to the query point overrides all other $k-1$ neighbors! Also check whether the prompt defines **locally enlarged neighborhoods** for ties.",
  },
  {
    id: "F1.3",
    moduleId: "ch01-knn-dt",
    title: "kNN Regression (Uniform & Weighted)",
    latex: String.raw`\hat{y}(\mathbf{x}) = \frac{1}{Z} \sum_{i \in N_k(\mathbf{x})} w_i\, y_i, \quad \text{uniform: } \hat{y}(\mathbf{x}) = \frac{1}{k}\sum_{i \in N_k(\mathbf{x})} y_i`,
    intuition:
      "Instead of taking the mode of class labels, kNN regression predicts the (weighted) mean of its $k$ nearest neighbors' continuous targets. When $k = N$ with uniform weights, every query predicts the global training average.",
    source: "Lecture 2a (kNN) · Slide 9 · Exam 2024 P1",
    cheatSheet: "helpful",
    watchOut:
      "In 1D ($D=1$), ALL $L_p$ norms collapse to the exact same absolute difference $|x - x_i|$! That includes $L_1$, $L_2$, and $L_\\infty$ (Exam 2024 P1b).",
  },
  {
    id: "F1.4",
    moduleId: "ch01-knn-dt",
    title: "Feature Standardization & Mahalanobis Distance",
    latex: String.raw`x'_{i,j} = \frac{x_{i,j} - \mu_j}{\sigma_j}, \qquad d_{\text{Mah}}(\mathbf{u}, \mathbf{v}) = \sqrt{(\mathbf{u}-\mathbf{v})^\top \Sigma^{-1} (\mathbf{u}-\mathbf{v})}`,
    intuition:
      "kNN distances are dominated by whichever feature has the largest numerical range (e.g., weight in grams vs. acceleration in $m/s^2$). Standardizing each feature to mean $0$, variance $1$ equals Mahalanobis distance with diagonal $\\Sigma = \\operatorname{diag}(\\sigma_1^2, \\dots, \\sigma_D^2)$.",
    source: "Lecture 2a (kNN) · Slides 17–18 · Retake 2019 P1",
    cheatSheet: "essential",
    watchOut:
      "Always compute $\\mu_j, \\sigma_j$ on the **training set only**, then apply those fixed constants to validation and test data. Decision Trees do NOT need feature scaling because each split tests a single feature's threshold independently.",
  },
  {
    id: "F1.5",
    moduleId: "ch01-knn-dt",
    title: "Binary Classification Metrics (Confusion Matrix)",
    latex: String.raw`\text{Prec} = \frac{TP}{TP+FP}, \quad \text{Rec} = \frac{TP}{TP+FN}, \quad F_1 = \frac{2\,\text{Prec}\cdot\text{Rec}}{\text{Prec}+\text{Rec}}, \quad \text{Acc} = \frac{TP+TN}{N}`,
    intuition:
      "Precision asks: *of everything I predicted positive, how many truly were?* Recall asks: *of all true positives, how many did I catch?* $F_1$ is their harmonic mean—useful under class imbalance where Accuracy misleads.",
    source: "Lecture 2a (kNN) · Slides 14–15",
    cheatSheet: "helpful",
  },
  {
    id: "F1.6",
    moduleId: "ch01-knn-dt",
    title: "Decision Tree Split Impurity Improvement",
    latex: String.raw`\Delta i(s, t) = i(t) - p_L\, i(t_L) - p_R\, i(t_R), \qquad p_L = \frac{|t_L|}{|t|},\; p_R = \frac{|t_R|}{|t|}`,
    intuition:
      "A greedy split $s$ at node $t$ is scored by how much it reduces the **size-weighted average impurity** of its children. We pick the feature and threshold that **maximize** $\\Delta i(s, t)$.",
    source: "Lecture 2b (DT) · Slide 14 & 23 · Exams 2018, 2022R, 2025",
    cheatSheet: "essential",
    watchOut:
      "Never forget the weights $p_L = N_L / N_t$ and $p_R = N_R / N_t$! For unweighted squared error in regression trees, read the prompt carefully—some exams define $g(Y, Y_L, Y_R) = e(Y) - e(Y_L) - e(Y_R)$ without dividing by $N$ (Exam 2023 P1).",
  },
  {
    id: "F1.7",
    moduleId: "ch01-knn-dt",
    title: "Three Classification Impurity Measures",
    latex: String.raw`i_E(t) = 1 - \max_c \pi_c, \quad i_G(t) = \sum_{c} \pi_c(1-\pi_c) = 1 - \sum_c \pi_c^2, \quad i_H(t) = -\sum_c \pi_c \log_2 \pi_c`,
    intuition:
      "With class proportions $\\pi_c = p(y=c\\mid t)$: **Misclassification error $i_E$** is piecewise linear (flat kinks cause $\\Delta i_E = 0$ traps); **Gini $i_G$** is the expected error if you guess labels randomly from $\\pi$; **Entropy $i_H$** is the expected bits needed to encode the class label. All three equal $0$ when pure and peak at uniform $\\pi_c = 1/C$.",
    source: "Lecture 2b (DT) · Slides 17–22 · Bishop PRML 14.4",
    cheatSheet: "essential",
    watchOut:
      "Always use $\\log_2$ (not $\\ln$) for IN2064 entropy calculations, and use the convention $0 \\log_2 0 = 0$. For Gini, $1 - \\sum \\pi_c^2$ is much faster and less error-prone by hand than $\\sum \\pi_c(1-\\pi_c)$.",
  },
  {
    id: "F1.8",
    moduleId: "ch01-knn-dt",
    title: "Regression Tree Leaf Prediction & Squared Error Gain",
    latex: String.raw`\bar{y}_R = \frac{1}{|R|}\sum_{i \in R} y_i, \qquad e(Y) = \sum_{y_i \in Y} (y_i - \bar{y})^2, \qquad g(Y, Y_L, Y_R) = e(Y) - e(Y_L) - e(Y_R)`,
    intuition:
      "Setting the derivative of $\\sum_{i \\in R} (y_i - \\hat{y})^2$ to zero proves the optimal constant leaf prediction is the sample **mean** $\\bar{y}_R$ (Bishop Ex 14.10). A split is better when $e(Y_L) + e(Y_R)$ drops, i.e., **maximize** $g(Y, Y_L, Y_R)$.",
    source: "Lecture 2b (DT) · Slide 39 · Bishop Ex 14.10 · Exam 2023 P1",
    cheatSheet: "essential",
    watchOut:
      "Sort samples by feature $x$ BEFORE listing candidate binary splits! In Exam 2023 P1 the table rows were intentionally unsorted in $x$ (`0.1, 0, 1.3, 0.4`).",
  },
  {
    id: "F1.9",
    moduleId: "ch01-knn-dt",
    title: "Reduced Error Pruning (Post-Pruning)",
    latex: String.raw`T \setminus T_t \text{ collapses inner node } t \text{ into a leaf}; \quad \text{prune } t^* = \arg\min_t \operatorname{err}_{D_V}(T \setminus T_t)`,
    intuition:
      "Grow an expressive tree on $D_T$, then greedily collapse whichever internal node $t$ most reduces **validation error** (equivalently maximizes validation accuracy). Stop when no single prune improves (or matches, per prompt rule) validation performance.",
    source: "Lecture 2b (DT) · Slide 37 · Retake 2023 P1",
    cheatSheet: "essential",
    watchOut:
      "When you prune node $t$, its new leaf prediction is determined by summing the **TRAINING** label counts of all descendant leaves under $t$—NEVER use validation labels to pick the leaf's majority class!",
  },
  {
    id: "F1.10",
    moduleId: "ch01-knn-dt",
    title: "Decision Tree Capacity Bounds (Binary vs Continuous)",
    latex: String.raw`\text{Binary } k \text{ features: } \max\text{leaves} = \min(2^k, N),\; \max\text{depth} = k \quad|\quad \text{Continuous: } \max\text{leaves} = N,\; \max\text{depth} = N-1\text{ (or }N\text{)}`,
    intuition:
      "A binary feature can only be tested once along any root-to-leaf path, capping depth at $k$ and leaves at $\\min(2^k, N)$. A continuous feature can be split repeatedly at different thresholds along the same path, allowing up to $N$ leaves (one per sample).",
    source: "Retake 2018 P1 · Lecture 2b (DT) · Slide 12",
    cheatSheet: "helpful",
    watchOut:
      "Check the course's depth convention: Retake 2018 official solution accepts max depth $N$ (or $N-1$ when each leaf holds $\\ge 1$ sample without empty leaves). State your assumption clearly for full credit.",
  },
];

export const FORMULAS_BY_ID: Record<string, FormulaCard> = Object.fromEntries(
  FORMULAS.map((f) => [f.id, f])
);
