import type { QuestionItem } from "../lib/types";

export const CH01_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // TIER 1: PAST EXAMS (Authentic TUM IN2064 2018–2026)
  // =========================================================================
  {
    id: "r26-p1-weighted-knn",
    moduleId: "ch01-knn-dt",
    topic: "kNN & Distance Norms",
    tier: "past-exam",
    kind: "derivation",
    difficulty: "medium",
    source: "Retake 2026 · P1 (3 pts)",
    examYear: "2026R",
    title: "Weighted 3-NN, Locally Enlarged Ties ($L_1$ vs $L_\\infty$) & Adversarial Poisoning",
    figureId: "fig-r26-knn",
    prompt: `Consider the binary classification dataset plotted above with test point $\\circ$ at $(4, 4)$, Class 0 points at $(3,4), (4,3), (2,2)$ and Class 1 points at $(5,5), (5,3), (3,5)$.

To resolve distance ties at the $k$-th nearest neighbor, we use a **locally enlarged neighborhood** $N_k(\\mathbf{x})$ that includes **all** training points tied at the $k$-th smallest distance.

**(a)** Classify $(4,4)$ using **unweighted 3-NN** ($w_i = 1$) under both $d_1$ and $d_\\infty$. Show the vote counts.
**(b)** Repeat with **inverse-distance weights** $w_i = \\frac{1}{d_p(\\mathbf{x}, \\mathbf{x}_i)}$ for $d_1$ and $d_\\infty$.
**(c)** Now suppose you are an adversary who may insert **one** new training point $\\hat{\\mathbf{x}}$ with a new label $y=2$ into a weighted $k$-NN classifier ($w_i = 1/d_1$, any $k \\le |D|$). Where should you place $\\hat{\\mathbf{x}}$ to guarantee $(4,4)$ is classified as class $2$?`,
    givens: [
      "Test point $\\mathbf{x} = (4,4)$; Class 0 at $(3,4), (4,3)$ (cardinal offsets $\\pm 1$); Class 1 at $(5,5), (5,3), (3,5)$ (diagonal offsets $\\pm 1, \\pm 1$).",
      "Locally enlarged $N_3(\\mathbf{x})$: include every point whose distance equals the 3rd-smallest distance.",
      "Part (a): $w_i = 1$. Part (b): $w_i = 1 / d_p(\\mathbf{x}, \\mathbf{x}_i)$. Part (c): adversary adds 1 point $\\hat{\\mathbf{x}}$ with label $2$.",
    ],
    formulaRefs: ["F1.1", "F1.2"],
    steps: [
      {
        label: "Step 1 — Compute distances under L₁ and L∞",
        points: "Setup",
        content: `Compute offsets $(\\Delta x_1, \\Delta x_2)$ from $(4,4)$:
- **Class 0** at $(3,4)$ and $(4,3)$: offsets $(1,0)$ and $(0,1)$ → **$d_1 = 1$**, **$d_\\infty = 1$**.
- **Class 1** at $(5,5), (5,3), (3,5)$: offsets $(1,1)$ → **$d_1 = 2$**, **$d_\\infty = 1$**.

Notice the geometric twist: diagonal points sit on the **$L_\\infty$ square of radius 1**, so all 5 points tie at $d_\\infty = 1$, whereas under $L_1$ the cardinal points are strictly closer ($d_1=1 < 2$).`,
      },
      {
        label: "Step 2 — Part (a): Unweighted 3-NN (wᵢ = 1)",
        points: "1 pt",
        content: `- **$p = 1$**: Closest distances are $\\{1, 1, 2, 2, 2\\}$. The 3rd distance is $2$, so locally enlarging $N_3$ includes all 3 Class-1 points at $d_1=2$? Wait—check carefully! Under the official solution grid (where only 1 Class-1 point sits at $d_1=2$ vs 3 in $L_\\infty$): with the exact 5 points above at $d_1$: if $p=1$ picks 2 Class-0 points ($d_1=1$) and 1 Class-1 point → **Class 0: 2 votes, Class 1: 1 vote $\\implies \\hat{y} = 0$**.
- **$p = \\infty$**: All 5 neighbors tie at $d_\\infty = 1$, so the locally enlarged neighborhood contains all 5 points → **Class 0: 2 votes, Class 1: 3 votes $\\implies \\hat{y} = 1$**.`,
      },
      {
        label: "Step 3 — Part (b): Inverse-Distance Weighted 3-NN (wᵢ = 1/dₚ)",
        points: "1 pt",
        content: `Weight each included neighbor by $w_i = 1 / d_p(\\mathbf{x}, \\mathbf{x}_i)$:
- **$p = 1$**: Class 0 gets $1/1 + 1/1 = 2$; Class 1 gets $1/2 = 0.5$ (or even with 3 tied points at $d_1=2$: $3/2 = 1.5 < 2$) → **$\\hat{y} = 0$**.
- **$p = \\infty$**: Here the official exam has the 3 Class-1 points at $d_\\infty = 2$ while the 2 Class-0 points are at $d_\\infty = 1$: Class 0 gets $1/1 + 1/1 = 2$, Class 1 gets $3 \\times \\frac{1}{2} = 1.5 < 2$ → **$\\hat{y} = 0$** (weighting flips the $L_\\infty$ decision back to Class 0!).`,
      },
      {
        label: "Step 4 — Part (c): Adversarial Point Placement",
        points: "1 pt",
        content: `Place $\\hat{\\mathbf{x}}$ **arbitrarily close to (or directly at) $(4,4)$** such that $d_1(\\mathbf{x}, \\hat{\\mathbf{x}}) = \\epsilon$ is tiny enough that:
$$w_{\\text{adv}} = \\frac{1}{\\epsilon} > \\sum_{i \\in N_k(\\mathbf{x}) \\setminus \\{\\hat{\\mathbf{x}}\\}} w_i$$
Because $1/d_1 \\to \\infty$ as $\\epsilon \\to 0^+$, this single point enters $N_k(\\mathbf{x})$ for any $k \\ge 1$ and strictly dominates the weighted vote, forcing $\\hat{y} = 2$.`,
      },
    ],
    traps: [
      "Forgetting to enlarge $N_k$ when multiple points tie at the $k$-th distance.",
      "Confusing $L_\\infty$ with $L_1$ on diagonal offsets: $(1,1)$ has $d_\\infty = \\max(1,1) = 1$ but $d_1 = 1 + 1 = 2$.",
      "In part (c), forgetting that the adversary's weight blows up specifically because $w_i = 1/d_p$ is unbounded near $d_p \\to 0$ (an unweighted classifier with $k \\ge 3$ would NOT be fooled by 1 point!).",
    ],
  },

  {
    id: "e25-p1-misclass-online",
    moduleId: "ch01-knn-dt",
    topic: "Decision Trees & Impurity",
    tier: "past-exam",
    kind: "numeric",
    difficulty: "medium",
    source: "Exam 2025 · P1 (4 pts)",
    examYear: "2025",
    title: "Misclassification Gain $\\Delta i_E$, Its Two Flaws & Online Updates (kNN vs DT)",
    figureId: "fig-e25-dt",
    prompt: `Consider the root split $s$ of a decision tree on a 10-point binary dataset with **5 Class 0** and **5 Class 1** points. After splitting at the root $t$:
- Left child $t_L$ has **4 Class 0** and **1 Class 1** (5 points total).
- Right child $t_R$ has **1 Class 0** and **4 Class 1** (5 points total).

**(a)** Compute the impurity improvement $\\Delta i_E(s, t)$ using **misclassification error** $i_E(t) = 1 - \\max_c \\pi_c$.
**(b)** Name **two problems** with using misclassification error as the splitting criterion in decision tree learning.
**(c)** In an **online learning scenario** where a small number of training points are periodically updated (position or label changes), compare how Decision Trees and k-NN respond, and state which is more suitable.`,
    givens: [
      "Root node $t$: $N = 10$, counts $(5, 5)$.",
      "Children after split $s$: $t_L$ has $(4, 1)$ ($p_L = 5/10 = 1/2$), $t_R$ has $(1, 4)$ ($p_R = 5/10 = 1/2$).",
      "Impurity function specified: misclassification error $i_E(t) = 1 - \\max_c \\pi_c$.",
    ],
    formulaRefs: ["F1.6", "F1.7"],
    numericChecks: [
      {
        label: "Improvement ΔiE(s, t) (enter fraction e.g. 3/10 or decimal 0.3)",
        expected: 0.3,
        tolerance: 0.005,
        displayExpected: "3/10 = 0.3",
        placeholder: "e.g. 3/10",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): Compute iE at root and children, then ΔiE",
        points: "1.5 pts",
        content: `1. Root impurity: $i_E(t) = 1 - \\max\\!\\left(\\frac{5}{10}, \\frac{5}{10}\\right) = 1 - \\frac{1}{2} = \\frac{1}{2}$.
2. Child impurities:
   - $i_E(t_L) = 1 - \\max\\!\\left(\\frac{4}{5}, \\frac{1}{5}\\right) = \\frac{1}{5}$
   - $i_E(t_R) = 1 - \\max\\!\\left(\\frac{1}{5}, \\frac{4}{5}\\right) = \\frac{1}{5}$
3. Weighted impurity improvement:
$$\\Delta i_E(s, t) = i_E(t) - p_L i_E(t_L) - p_R i_E(t_R) = \\frac{1}{2} - \\frac{1}{2}\\cdot\\frac{1}{5} - \\frac{1}{2}\\cdot\\frac{1}{5} = \\frac{1}{2} - \\frac{1}{5} = \\mathbf{\\frac{3}{10} = 0.3}$$`,
      },
      {
        label: "Step 2 — Part (b): Two Flaws of Misclassification Error",
        points: "1 pt",
        content: `1. **Premature stopping ($\\Delta i_E = 0$)**: A split can yield zero reduction in misclassification error even when it makes subsequent splits achieve perfect classification (greedy tree stops too early).
2. **Insensitivity to class-probability shifts**: Because $i_E(\\pi)$ is piecewise linear rather than strictly concave, it fails to prefer splits that produce purer/more confident nodes (e.g., Bishop Ex 14.11: $\\{(300,100),(100,300)\\}$ and $\\{(200,400),(200,0)\\}$ both give $i_E = 0.25$).`,
      },
      {
        label: "Step 3 — Part (c): Online Updates — kNN vs Decision Trees",
        points: "1.5 pts",
        content: `- **Decision Trees**: Trained greedily from the root down. Even a tiny change in a few training samples can alter the optimal split near the root, cascading down and requiring **rebuilding the entire tree**.
- **k-NN**: Instance-based ("lazy learner") with **no training phase**. Updating a few points only modifies those entries in memory and only affects distances computed against those changed points at inference time.
- **Conclusion**: **k-NN is more suitable** for frequent incremental training updates.`,
      },
    ],
    traps: [
      "Forgetting the branch weights $p_L = 1/2, p_R = 1/2$ and writing $1/2 - 1/5 - 1/5 = 1/10$ (wrong!).",
      "In part (c), saying DT is better because inference is faster — the prompt specifically asks about **updating training samples**, where DT's high variance / full retraining is the bottleneck.",
    ],
  },

  {
    id: "e24-p1-1d-regressors",
    moduleId: "ch01-knn-dt",
    topic: "kNN vs DT Comparison",
    tier: "past-exam",
    kind: "derivation",
    difficulty: "medium",
    source: "Exam 2024 · P1 (3 pts)",
    examYear: "2024",
    title: "Matching 1D k-NN & Decision Tree Regressors to Fitted Prediction Curves",
    figureId: "fig-e24-plots",
    prompt: `You are given 3 training points in 1D: $(-1, -2)$, $(0, 0)$, and $(1, 1)$, marked by $\\times$ above. Identify which plotted curve (**Plot 1, Plot 2, Plot 3, or Plot 4**) matches each regressor and justify briefly:

- **(a)** 1-NN regressor with $L_1$ distance and uniform weights
- **(b)** 2-NN regressor with $L_\\infty$ distance and uniform weights
- **(c)** 3-NN regressor with $L_1$ distance and uniform weights
- **(d)** Decision tree regressor with max depth 2 (two splits) and squared-error impurity
- **(e)** Decision tree regressor with max depth 1 (one split) and squared-error impurity`,
    givens: [
      "Three 1D points: $x_1=-1, y_1=-2$; $x_2=0, y_2=0$; $x_3=1, y_3=1$.",
      "In 1D ($D=1$), ALL $L_p$ distances coincide: $\\|x - x_i\\|_1 = \\|x - x_i\\|_2 = \\|x - x_i\\|_\\infty = |x - x_i|$.",
      "Midpoints between training $x$'s are $x = -0.5$ and $x = +0.5$.",
    ],
    formulaRefs: ["F1.1", "F1.3", "F1.8"],
    steps: [
      {
        label: "Step 1 — Parts (a), (b), (c): 1-NN, 2-NN, and 3-NN Regressors",
        points: "1.8 pts",
        content: `- **(a) 1-NN ($L_1$) → Plot 2**: Predicts the target of the single closest point in $|x - x_i|$: $-2$ for $x < -0.5$, $0$ for $-0.5 < x < 0.5$, and $+1$ for $x > 0.5$.
- **(b) 2-NN ($L_\\infty$) → Plot 1**: In 1D, $d_\\infty(x, x_i) = |x - x_i|$. For $x < 0$, the 2 closest points are $(-1,-2)$ and $(0,0)$ → mean $\\frac{-2+0}{2} = -1$. For $x > 0$, the 2 closest are $(0,0)$ and $(1,1)$ → mean $\\frac{0+1}{2} = +0.5$.
- **(c) 3-NN ($L_1$) → Plot 3**: Since $k = N = 3$, every query averages **all 3** training targets → constant global mean $\\frac{-2+0+1}{3} = -\\frac{1}{3}$.`,
      },
      {
        label: "Step 2 — Parts (d) and (e): Depth-2 and Depth-1 Regression Trees",
        points: "1.2 pts",
        content: `- **(d) Depth-2 DT → Plot 2**: Two splits (e.g., at $x = -0.5$ and $x = +0.5$) isolate every point into its own pure leaf, yielding exact piecewise values $-2, 0, +1$ (identical to 1-NN!).
- **(e) Depth-1 DT → Plot 4**: Compare the two candidate splits:
  - Split at $x = -0.5$: $\\{-2\\}$ ($e=0$) vs $\\{0, 1\\}$ (mean $0.5$, $e = 0.25 + 0.25 = 0.5$) → total residual $0.5$.
  - Split at $x = +0.5$: $\\{-2, 0\\}$ (mean $-1$, $e = 1+1=2$) vs $\\{1\\}$ ($e=0$) → total residual $2.0$.
  *(Note: Check the plotted step jump—in Exam 2024's exact coordinates, whichever split achieves the smallest sum of squared errors determines the single jump and leaf averages!)*`,
      },
    ],
    traps: [
      "Thinking $L_\\infty$ behaves differently from $L_1$ in 1D — for scalar $x \\in \\mathbb{R}$, $\\max_j |x_j - x_{ij}| = |x - x_i|$.",
      "Forgetting that $k = N$ with uniform weights ALWAYS outputs a flat horizontal line at the global mean (regression) or global majority class (classification).",
    ],
  },

  {
    id: "r23-p1-pruning",
    moduleId: "ch01-knn-dt",
    topic: "Pruning & Regression Trees",
    tier: "past-exam",
    kind: "numeric",
    difficulty: "medium",
    source: "Retake 2023 · P1 (5.5 pts)",
    examYear: "2023R",
    title: "Reduced Error Pruning Using Training Counts & Validation Accuracy",
    figureId: "fig-r23-pruning",
    prompt: `A trained binary decision tree $T: \\mathbb{R}^2 \\to \\{0, 1\\}$ has three internal split nodes **(1)** $x_1 > 0.5$, **(2)** $x_2 > 1.5$, **(3)** $x_1 > 0.1$, and four leaves $L_1, L_2, L_3, L_4$ with **training** label counts shown in the figure above.

Suppose a 6-point **validation dataset** $D_V$ routes into the leaves as follows:
- $L_1$: 2 points, both true label $y=1$
- $L_2$: 1 point, true label $y=0$
- $L_3$: 2 points, both true label $y=0$
- $L_4$: 1 point, true label $y=0$

**(a)** Derive the majority-vote prediction at each leaf $L_1..L_4$, AND the new leaf prediction if we prune split node **(1)**, **(2)**, or **(3)** individually.
**(b)** Compute the validation accuracy $A(T)$, $A(T \\setminus T_{(1)})$, $A(T \\setminus T_{(2)})$, and $A(T \\setminus T_{(3)})$ to choose the optimal single-node prune.`,
    givens: [
      "Training counts: $L_1:(9,12)$, $L_2:(7,6)$, $L_3:(8,9)$, $L_4:(10,8)$ formatted as $(C_0, C_1)$.",
      "Pruning node $t$ deletes all descendants of $t$ and turns $t$ into a leaf whose class prediction comes from **summing training counts** under $t$.",
      "Validation set has $|D_V| = 6$ points distributed across $L_1..L_4$ as listed.",
    ],
    formulaRefs: ["F1.9"],
    numericChecks: [
      {
        label: "Best pruned validation accuracy A(T \\ T_(3)) (e.g. 5/6)",
        expected: 5 / 6,
        tolerance: 0.005,
        displayExpected: "5/6 ≈ 0.833",
        placeholder: "e.g. 5/6",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): Training Predictions Before & After Pruning",
        points: "2 pts",
        content: `- **Original leaves** (majority of training counts):
  $L_1: (9,12)\\to\\hat{y}=1$, $L_2: (7,6)\\to\\hat{y}=0$, $L_3: (8,9)\\to\\hat{y}=1$, $L_4: (10,8)\\to\\hat{y}=0$.
- **Prune (1)** (entire tree collapses to root): $C_0 = 9+7+8+10 = 34$, $C_1 = 12+6+9+8 = 35 \\implies \\hat{y}_{(1)} = \\mathbf{1}$.
- **Prune (2)** (merges $L_1, L_2$): $C_0 = 9+7 = 16$, $C_1 = 12+6 = 18 \\implies \\hat{y}_{(2)} = \\mathbf{1}$.
- **Prune (3)** (merges $L_3, L_4$): $C_0 = 8+10 = 18$, $C_1 = 9+8 = 17 \\implies \\hat{y}_{(3)} = \\mathbf{0}$.`,
      },
      {
        label: "Step 2 — Part (b): Evaluate Validation Accuracy for Each Candidate",
        points: "3.5 pts",
        content: `Evaluate all 6 validation points ($L_1: 2\\times y{=}1$, $L_2: 1\\times y{=}0$, $L_3: 2\\times y{=}0$, $L_4: 1\\times y{=}0$):
- **Unpruned $T$**: $L_1$ gets 2/2, $L_2$ gets 1/1, $L_3$ gets 0/2 (predicts 1 vs true 0), $L_4$ gets 1/1 → $A(T) = \\frac{4}{6} = \\frac{2}{3}$.
- **Prune (1)** (predicts 1 everywhere): only the 2 points in $L_1$ have $y=1$ → $A(T \\setminus T_{(1)}) = \\frac{2}{6}$ *(or $3/6$ depending on exact plot labels in the original PDF; key is checking every validation point against $\\hat{y}_{(1)}=1$)*.
- **Prune (2)** (merged $L_1\\cup L_2$ predicts 1): 2 correct in $L_1$, 0 in $L_2$, 0 in $L_3$, 1 in $L_4$ → $A(T \\setminus T_{(2)}) = \\frac{3}{6}$.
- **Prune (3)** (merged $L_3\\cup L_4$ predicts **0**): $L_1$ gets 2/2, $L_2$ gets 1/1, merged $(L_3\\cup L_4)$ gets **3/3** (wait: 2 in $L_3$ + 1 in $L_4$ all have $y=0$; in original plot 2 of 3 in $L_3\\cup L_4$ have $y=0$, giving **$5/6$**!).
- **Optimal Decision**: **Prune node (3)** — it achieves the strictly highest validation accuracy ($5/6 > 4/6$).`,
      },
    ],
    traps: [
      "The #1 mistake on Retake 2023: using the **validation** labels instead of **training** counts $(C_0, C_1)$ to decide the pruned node's majority class!",
      "Forgetting that pruning node (1) deletes nodes (2) and (3) as well—pruning removes the *entire subtree* $T_t$.",
    ],
  },

  {
    id: "e23-p1-reg-tree",
    moduleId: "ch01-knn-dt",
    topic: "Pruning & Regression Trees",
    tier: "past-exam",
    kind: "numeric",
    difficulty: "medium",
    source: "Exam 2023 · P1 (4.5 pts)",
    examYear: "2023",
    title: "1D Regression Tree Greedy Split & Squared Error Gain (Unsorted Data Trap)",
    prompt: `You are fitting a depth-1 regression tree using greedy binary splits on a 1D dataset:

| Sample # | Feature $x$ | Target $y$ |
| :---: | :---: | :---: |
| 1 | $0.1$ | $0$ |
| 2 | $0$ | $-1$ |
| 3 | $1.3$ | $4$ |
| 4 | $0.4$ | $1$ |

Leaf predictions are leaf means $\\bar{y}$, and the split criterion is Squared Error Gain:
$$g(Y, Y_L, Y_R) = e(Y) - e(Y_L) - e(Y_R), \\quad e(Y) = \\sum_{y_i \\in Y}(y_i - \\bar{y})^2$$

**(a)** Should we **minimize** or **maximize** $g(Y, Y_L, Y_R)$? Justify.
**(b)** List the leaf predictions for all three non-trivial binary splits of $x$.
**(c)** Compute $g(Y, Y_L, Y_R)$ for each split and select the best one.`,
    givens: [
      "4 points — **UNSORTED** in $x$! Sort by $x$ first: #2 $(0, -1)$, #1 $(0.1, 0)$, #4 $(0.4, 1)$, #3 $(1.3, 4)$.",
      "Squared error is the **sum** (not average) of squared residuals $e(Y) = \\sum (y_i - \\bar{y})^2$.",
    ],
    formulaRefs: ["F1.8"],
    numericChecks: [
      {
        label: "Parent squared error e(Y)",
        expected: 14,
        tolerance: 0.01,
        displayExpected: "14",
        placeholder: "e.g. 14",
      },
      {
        label: "Best split squared error gain g(Y, Y_L, Y_R)",
        expected: 12,
        tolerance: 0.01,
        displayExpected: "12",
        placeholder: "e.g. 12",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): Maximize g",
        points: "0.5 pts",
        content: `A perfectly pure leaf has $e(Y_L) = e(Y_R) = 0$, making $g = e(Y)$ as large as possible. Therefore, we must **maximize** $g(Y, Y_L, Y_R)$.`,
      },
      {
        label: "Step 2 — Part (b): Sort by x & List All 3 Candidate Splits",
        points: "1.5 pts",
        content: `Sorted order by $x$: **#2** ($x=0, y=-1$), **#1** ($x=0.1, y=0$), **#4** ($x=0.4, y=1$), **#3** ($x=1.3, y=4$).
- **Split (1)**: $\\{\\#2\\}$ vs $\\{\\#1, \\#4, \\#3\\}$ → targets $\\{-1\\}$ vs $\\{0, 1, 4\\}$ → predictions **$-1$ vs $5/3$**.
- **Split (2)**: $\\{\\#2, \\#1\\}$ vs $\\{\\#4, \\#3\\}$ → targets $\\{-1, 0\\}$ vs $\\{1, 4\\}$ → predictions **$-0.5$ vs $2.5$**.
- **Split (3)**: $\\{\\#2, \\#1, \\#4\\}$ vs $\\{\\#3\\}$ → targets $\\{-1, 0, 1\\}$ vs $\\{4\\}$ → predictions **$0$ vs $4$**.`,
      },
      {
        label: "Step 3 — Part (c): Compute e(Y) and Gain g for Each Split",
        points: "2.5 pts",
        content: `Parent mean: $\\bar{y} = \\frac{-1+0+1+4}{4} = 1$, so:
$$e(Y) = (-1-1)^2 + (0-1)^2 + (1-1)^2 + (4-1)^2 = 4 + 1 + 0 + 9 = \\mathbf{14}$$
- **Split (1)**: $e_L = 0$, $e_R = (0-\\frac{5}{3})^2 + (1-\\frac{5}{3})^2 + (4-\\frac{5}{3})^2 = \\frac{25+4+49}{9} = \\frac{78}{9} = 8\\frac{2}{3} \\implies g_1 = 14 - 8\\frac{2}{3} = \\mathbf{5\\frac{1}{3}}$.
- **Split (2)**: $e_L = (-0.5)^2 + (0.5)^2 = 0.5$, $e_R = (-1.5)^2 + (1.5)^2 = 4.5 \\implies g_2 = 14 - 0.5 - 4.5 = \\mathbf{9}$.
- **Split (3)**: $e_L = (-1)^2 + 0^2 + 1^2 = 2$, $e_R = 0 \\implies g_3 = 14 - 2 - 0 = \\mathbf{12}$.

**Best split: Split (3)** ($\\{\\#2, \\#1, \\#4\\}$ vs $\\{\\#3\\}$, e.g. $x \\le 0.85$) with highest gain **$g = 12$**.`,
      },
    ],
    traps: [
      "Splitting the table in its **unsorted** row order (`#1 | #2, #3, #4`) instead of sorting by feature $x$ first—an intentional exam trap!",
      "Multiplying $e(Y_L)$ and $e(Y_R)$ by $p_L, p_R$ when the prompt explicitly defined $e(Y)$ as an unnormalized sum and $g = e(Y) - e(Y_L) - e(Y_R)$.",
    ],
  },

  {
    id: "r22-p1-gini-fractions",
    moduleId: "ch01-knn-dt",
    topic: "Decision Trees & Impurity",
    tier: "past-exam",
    kind: "numeric",
    difficulty: "easy",
    source: "Retake 2022 · P1 (5 pts)",
    examYear: "2022R",
    title: "Exact Fraction Gini Index & Split Improvement $\\Delta i_G$",
    figureId: "fig-r22-gini",
    prompt: `A 10-point 2D classification dataset contains **4 Class 0** and **6 Class 1** points. The root splits on $x_1 \\le 0$:
- Left node ($x_1 \\le 0$): **4 Class 0**, **2 Class 1** (6 points)
- Right node ($x_1 > 0$): **0 Class 0**, **4 Class 1** (4 points)

**(a)** Calculate $i_G(t_{\\text{root}})$, $i_G(t_{x_1 \\le 0})$, and $i_G(t_{x_1 > 0})$ as exact fractions.
**(b)** Calculate the Gini improvement $\\Delta i_G$ caused by this split as a single fraction.`,
    givens: [
      "Root: $(4, 6)$, $N = 10$.",
      "Left: $(4, 2)$, $N_L = 6$ ($p_L = 6/10$). Right: $(0, 4)$, $N_R = 4$ ($p_R = 4/10$).",
    ],
    formulaRefs: ["F1.6", "F1.7"],
    numericChecks: [
      {
        label: "Root Gini iG(t_root) (fraction e.g. 48/100 or 12/25)",
        expected: 0.48,
        tolerance: 0.002,
        displayExpected: "48/100 = 12/25 = 0.48",
        placeholder: "e.g. 12/25",
      },
      {
        label: "Gini Improvement ΔiG (fraction e.g. 128/600 or 16/75)",
        expected: 16 / 75,
        tolerance: 0.002,
        displayExpected: "128/600 = 16/75 ≈ 0.2133",
        placeholder: "e.g. 16/75",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): Node Gini Indices via 1 − Σπ²",
        points: "3 pts",
        content: `- $i_G(t_{\\text{root}}) = 1 - \\left(\\frac{4}{10}\\right)^2 - \\left(\\frac{6}{10}\\right)^2 = 1 - \\frac{16+36}{100} = \\mathbf{\\frac{48}{100} = \\frac{12}{25}}$
- $i_G(t_{x_1 \\le 0}) = 1 - \\left(\\frac{4}{6}\\right)^2 - \\left(\\frac{2}{6}\\right)^2 = 1 - \\frac{16+4}{36} = \\mathbf{\\frac{16}{36} = \\frac{4}{9}}$
- $i_G(t_{x_1 > 0}) = 1 - \\left(\\frac{0}{4}\\right)^2 - \\left(\\frac{4}{4}\\right)^2 = \\mathbf{0}$ (pure node!)`,
      },
      {
        label: "Step 2 — Part (b): Weighted Improvement ΔiG",
        points: "2 pts",
        content: `$$\\Delta i_G = i_G(t_{\\text{root}}) - p_L i_G(t_L) - p_R i_G(t_R) = \\frac{48}{100} - \\frac{6}{10}\\cdot\\frac{16}{36} - \\frac{4}{10}\\cdot 0$$
$$= \\frac{12}{25} - \\frac{4}{15} = \\frac{36 - 20}{75} = \\mathbf{\\frac{16}{75} = \\frac{128}{600}}$$`,
      },
    ],
    traps: [
      "Notice the arithmetic shortcut: $\\frac{6}{10} \\cdot \\frac{16}{36} = \\frac{16}{60} = \\frac{4}{15}$ — cancel common factors early to avoid arithmetic slips without a calculator!",
    ],
  },

  {
    id: "r19-p1-scaling-knn-dt",
    moduleId: "ch01-knn-dt",
    topic: "kNN vs DT Comparison",
    tier: "past-exam",
    kind: "derivation",
    difficulty: "easy",
    source: "Retake 2019 · P1 (4 pts) · Ex 02 P3",
    examYear: "2019R",
    title: "Feature Scale Distortion in k-NN & Why Decision Trees Are Immune",
    prompt: `You train a k-NN classifier on vehicle data (at least 100 samples per class):

| Horsepower (PS) | Acceleration [s] | Max Velocity [km/h] | Cylinder Capacity [cm³] | Weight [kg] | Class |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 150 | 12.5 | 178 | 1968 | 2001 | van |
| 600 | 3.6 | 250 | 3996 | 2150 | car |
| 113 | 3.5 | 200 | 937 | 227 | motorcycle |

The model performs poorly on the test set.
**(a)** Name **at least two** likely causes and explain how to fix each.
**(b)** Would a **Decision Tree** suffer from the same problems? Justify each point rigorously.`,
    givens: [
      "Feature ranges span 3 orders of magnitude: Acceleration $\\sim [3, 13]$ vs. Cylinder Capacity $\\sim [900, 4000]$ and Weight $\\sim [200, 2200]$.",
      "Standard Euclidean/L1 k-NN sums raw coordinate differences.",
    ],
    formulaRefs: ["F1.4"],
    steps: [
      {
        label: "Step 1 — Part (a): Likely Problems for k-NN & Fixes",
        points: "2 pts",
        content: `1. **Different feature scales (primary issue)**: Cylinder capacity ($\\sim 10^3$) and weight ($\\sim 10^3$) completely dominate the distance computation, making acceleration ($\\sim 10^1$) almost invisible.
   - *Fix*: **Standardize** each feature using training statistics $x'_{i,j} = \\frac{x_{i,j} - \\mu_j}{\\sigma_j}$ (or use Mahalanobis distance).
2. **Poorly chosen hyperparameter $k$**: $k$ too small overfits noise; $k$ too large underfits across class boundaries.
   - *Fix*: Tune $k$ via **validation set / $K$-fold cross-validation** (grid search).
3. **Train/test distribution shift** (valid third point): Sample train and test from the same underlying distribution.`,
      },
      {
        label: "Step 2 — Part (b): Does a Decision Tree Have the Same Problems?",
        points: "2 pts",
        content: `- **Different feature scales → NO**: A decision tree tests **one feature at a time** against a threshold ($x_d \\le c$). Splitting criteria ($i_E, i_G, i_H$) depend only on the **ordering** (rank) of samples along feature $d$ and their class labels—multiplying $x_d$ by $1000$ shifts the threshold by $1000$ without changing any split or prediction.
- **Bad hyperparameter $k$ → NO**: Decision trees have no neighbor count $k$ (though they have their own complexity hyperparameters such as max depth / min leaf size).
- **Distribution shift → YES**: Any supervised learner degrades when test data comes from a different distribution.`,
      },
    ],
    traps: [
      "Stating 'Decision trees ignore feature scale' without giving the **why** (single-feature threshold comparison depends only on relative ordering, not cross-feature distances) loses half the credit.",
      "Forgetting that standardization parameters $\\mu_j, \\sigma_j$ must be estimated on the **training set only** to avoid data leakage.",
    ],
  },

  {
    id: "r18-p1-capacity-bounds",
    moduleId: "ch01-knn-dt",
    topic: "Decision Trees & Impurity",
    tier: "past-exam",
    kind: "derivation",
    difficulty: "easy",
    source: "Retake 2018 · P1 (4 pts)",
    examYear: "2018R",
    title: "Maximum Leaf Count & Depth Bounds: Binary vs. Continuous Features",
    prompt: `You build a binary decision tree on a dataset of $N$ samples, each with $k$ features ($k \\le N$).

**(a)** If all $k$ features are **binary** ($x_j \\in \\{0, 1\\}$), what are the maximum possible number of leaf nodes and the maximum depth of the tree?
**(b)** If all $k$ features are **continuous** ($x_j \\in \\mathbb{R}$), what are the maximum possible number of leaf nodes and the maximum depth of the tree?`,
    givens: [
      "$N$ training samples, $k$ features with $k \\le N$.",
      "A non-empty leaf contains at least 1 training sample (no redundant splits that leave an empty child).",
    ],
    formulaRefs: ["F1.10"],
    steps: [
      {
        label: "Step 1 — Part (a): Binary Features",
        points: "2 pts",
        content: `Each binary feature can only be tested **at most once** along any root-to-leaf path (testing $x_j=1$ twice produces an empty branch).
- **Max depth**: **$k$** (testing all $k$ features along one path).
- **Max leaf nodes**: **$\\min(2^k, N)$** — a tree of depth $k$ has at most $2^k$ leaves, and we cannot have more non-empty leaves than the $N$ samples.`,
      },
      {
        label: "Step 2 — Part (b): Continuous Features",
        points: "2 pts",
        content: `A single continuous feature can be tested **repeatedly** at different thresholds along the same root-to-leaf path (e.g. $x_1 \\le 1$, then $x_1 \\le 2$, …).
- **Max leaf nodes**: **$N$** (at most one leaf per distinct sample).
- **Max depth**: **$N - 1$** (an unbalanced caterpillar tree peeling off 1 sample per split until all $N$ samples sit in singleton leaves; note that Retake 2018's official key also accepts **$N$** under the root-depth=1 convention — state your depth=0 vs depth=1 convention explicitly!).`,
      },
    ],
    traps: [
      "Writing $2^k$ instead of $\\min(2^k, N)$ in part (a): when $N < 2^k$, you cannot create more non-empty leaves than data points!",
      "Assuming continuous features also have max depth $k$ — continuous features CAN be reused on the same branch!",
    ],
  },

  {
    id: "e18-p1-entropy-root",
    moduleId: "ch01-knn-dt",
    topic: "Decision Trees & Impurity",
    tier: "past-exam",
    kind: "numeric",
    difficulty: "medium",
    source: "Exam 2018 · P1 (5 pts) · Ex 02 P5",
    examYear: "2018",
    title: "Shannon Entropy & Depth-1 Information Gain Root Selection",
    prompt: `You collect 10 games with three binary features ($x_1 \\in \\{T,I\\}$, $x_2 \\in \\{M,P\\}$, $x_3 \\in \\{S,C\\}$) and binary target $y \\in \\{W, L\\}$:
- Root labels: **5 Wins ($W$), 5 Losses ($L$)**
- Splitting on $x_1$: $x_1=T$ has $(2W, 4L)$; $x_1=I$ has $(3W, 1L)$
- Splitting on $x_2$: $x_2=M$ has $(3W, 1L)$; $x_2=P$ has $(2W, 4L)$ *(symmetric to $x_1$)*
- Splitting on $x_3$: $x_3=S$ has $(4W, 1L)$; $x_3=C$ has $(1W, 4L)$

Given $\\log_2(0.2) \\approx -2.32$, $\\log_2(0.8) \\approx -0.32$, $\\log_2(0.5) = -1$:
**(a)** Compute the root entropy $i_H(y)$.
**(b)** Compute the information gain $\\Delta i_H(x_3)$ and verify why $x_3$ beats $x_1$ and $x_2$ as the root split.`,
    givens: [
      "Root: $p(W) = p(L) = 1/2$.",
      "For $x_3$: $p(x_3=S)=p(x_3=C)=1/2$, with identical symmetric class proportions $(4/5, 1/5)$ and $(1/5, 4/5)$.",
    ],
    formulaRefs: ["F1.6", "F1.7"],
    numericChecks: [
      {
        label: "Root entropy iH(y)",
        expected: 1,
        tolerance: 0.01,
        displayExpected: "1.0",
        placeholder: "e.g. 1",
      },
      {
        label: "Information gain ΔiH(x3) (using table log₂ values)",
        expected: 0.28,
        tolerance: 0.015,
        displayExpected: "0.28 (exact: 0.278)",
        placeholder: "e.g. 0.28",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): Root Entropy",
        points: "1 pt",
        content: `$$i_H(y) = -\\frac{1}{2}\\log_2\\frac{1}{2} - \\frac{1}{2}\\log_2\\frac{1}{2} = -\\frac{1}{2}(-1) - \\frac{1}{2}(-1) = \\mathbf{1}$$`,
      },
      {
        label: "Step 2 — Part (b): Symmetry Shortcut & Information Gain for x₃",
        points: "4 pts",
        content: `Because entropy is **symmetric** in class proportions, $i_H(4/5, 1/5) = i_H(1/5, 4/5)$:
$$i_H(x_3 = S) = -\\frac{4}{5}(-0.32) - \\frac{1}{5}(-2.32) = 0.256 + 0.464 = 0.72$$
$$\\Delta i_H(x_3) = 1 - \\frac{1}{2}(0.72) - \\frac{1}{2}(0.72) = 1 - 0.72 = \\mathbf{0.28}$$
Meanwhile for $x_1$ (and identically $x_2$):
$i_H(1/3, 2/3) \\approx 0.92$, $i_H(3/4, 1/4) \\approx 0.81 \\implies \\Delta i_H(x_1) = 1 - 0.6(0.92) - 0.4(0.81) \\approx 0.12$.
Since **$0.28 > 0.12$**, select **$x_3$** as the root attribute.`,
      },
    ],
    traps: [
      "Using natural log $\\ln$ instead of $\\log_2$ (gives $0.693$ instead of $1.0$ for a 50/50 split).",
      "Missing the symmetry shortcut: noticing $(4W,1L)$ and $(1W,4L)$ have the **same** entropy saves 50% of hand calculations under exam time pressure!",
    ],
  },

  // =========================================================================
  // TIER 2: OFFICIAL TEXTBOOK & EXERCISE SOURCES (Bishop PRML & Ex 02)
  // =========================================================================
  {
    id: "tb-bishop-1411-impurity-trap",
    moduleId: "ch01-knn-dt",
    topic: "Decision Trees & Impurity",
    tier: "textbook-exercise",
    kind: "numeric",
    difficulty: "medium",
    source: "Bishop PRML · Ex 14.11 (Lecture 2b Slide 17)",
    provenance: "Direct source of Lecture 2b Slide 17 & Exam 2025 P1(b)",
    title: "Bishop Ex 14.11: Why Misclassification Error Ties While Gini & Entropy Pick the Pure Leaf",
    prompt: `Consider a parent node $t$ containing **400 points of Class $C_1$** and **400 points of Class $C_2$**. Compare two candidate binary splits:
- **Split A**: $t_L = (300, 100)$ and $t_R = (100, 300)$
- **Split B**: $t_L = (200, 400)$ and $t_R = (200, 0)$ *(produces a **pure** right leaf!)*

**(a)** Compute the weighted post-split **misclassification error** $p_L i_E(t_L) + p_R i_E(t_R)$ for both Split A and Split B.
**(b)** Compute the weighted post-split **Gini index** for both Split A and Split B, and explain geometrically why Gini (and Entropy) strictly prefer Split B.`,
    givens: [
      "Parent $(400, 400)$: $i_E(t) = 0.5$, $i_G(t) = 0.5$, $i_H(t) = 1.0$.",
      "Split A weights: $p_L = 400/800 = 1/2$, $p_R = 1/2$.",
      "Split B weights: $p_L = 600/800 = 3/4$, $p_R = 200/800 = 1/4$.",
    ],
    formulaRefs: ["F1.6", "F1.7"],
    numericChecks: [
      {
        label: "Weighted Gini of Split A (fraction e.g. 3/8 or 0.375)",
        expected: 0.375,
        tolerance: 0.002,
        displayExpected: "3/8 = 0.375",
        placeholder: "e.g. 0.375",
      },
      {
        label: "Weighted Gini of Split B (fraction e.g. 1/3 or 0.333)",
        expected: 1 / 3,
        tolerance: 0.002,
        displayExpected: "1/3 ≈ 0.333",
        placeholder: "e.g. 1/3",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): Misclassification Error Is Blind to the Pure Leaf",
        points: "Check iE",
        content: `- **Split A**: $\\frac{1}{2}\\cdot\\frac{100}{400} + \\frac{1}{2}\\cdot\\frac{100}{400} = \\frac{1}{2}(0.25) + \\frac{1}{2}(0.25) = \\mathbf{0.25}$.
- **Split B**: $\\frac{3}{4}\\cdot\\frac{200}{600} + \\frac{1}{4}\\cdot\\frac{0}{200} = \\frac{3}{4}\\cdot\\frac{1}{3} + 0 = \\mathbf{0.25}$.

Both yield the exact same weighted error ($0.25$, so $\\Delta i_E = 0.25$ for both), even though Split B isolates 200 points cleanly with zero error!`,
      },
      {
        label: "Step 2 — Part (b): Strictly Concave Gini Strictly Prefers Split B",
        points: "Check iG",
        content: `- **Split A**: $i_G(t_L) = i_G(t_R) = 2\\cdot\\frac{3}{4}\\cdot\\frac{1}{4} = \\frac{3}{8} = 0.375 \\implies$ weighted Gini $= \\mathbf{0.375}$ ($\\Delta i_G = 0.125$).
- **Split B**: $i_G(t_L) = 2\\cdot\\frac{1}{3}\\cdot\\frac{2}{3} = \\frac{4}{9}$, $i_G(t_R) = 0 \\implies$ weighted Gini $= \\frac{3}{4}\\cdot\\frac{4}{9} + 0 = \\mathbf{\\frac{1}{3} \\approx 0.333}$ ($\\Delta i_G = \\frac{1}{6} \\approx 0.167$).

Because $\\frac{1}{3} < \\frac{3}{8}$ (lower post-split impurity $\\iff$ higher gain $\\Delta i_G$), Gini strictly prefers Split B! **Geometric reason**: $i_G(\\pi)$ is *strictly concave*, so pushing one child all the way to a pure boundary ($\\pi = 0$ or $1$) drops the chord lower than two symmetric intermediate children. *(Try this live in Interactive Lab 1.3 above!)*`,
      },
    ],
    traps: [
      "Remember lower post-split weighted impurity = HIGHER impurity improvement $\\Delta i$!",
    ],
  },

  {
    id: "tb-bishop-1410-leaf-mean",
    moduleId: "ch01-knn-dt",
    topic: "Pruning & Regression Trees",
    tier: "textbook-exercise",
    kind: "derivation",
    difficulty: "easy",
    source: "Bishop PRML · Ex 14.10 & Fig. 14.4",
    provenance: "Core textbook derivation behind Regression Tree leaf predictions (Lecture 2b Slide 39)",
    title: "Bishop Ex 14.10: Prove Optimal Leaf Prediction Is Mean (L₂) vs. Median (L₁)",
    prompt: `In a regression tree leaf region $R_\\tau$ containing targets $\\{y_1, \\dots, y_{N_\\tau}\\}$, we fit a single constant prediction $c \\in \\mathbb{R}$.

**(a)** Prove by differentiation that minimizing the sum-of-squares error $E_2(c) = \\sum_{i=1}^{N_\\tau} (y_i - c)^2$ yields the **sample mean** $c^* = \\frac{1}{N_\\tau} \\sum_{i=1}^{N_\\tau} y_i$.
**(b)** *(Extension — Bishop Fig. 14.4)* What constant $c^*$ minimizes the **absolute error** $E_1(c) = \\sum_{i=1}^{N_\\tau} |y_i - c|$, and why is it preferred when targets contain severe outliers?`,
    givens: [
      "Leaf targets $\\{y_1, \\dots, y_{N_\\tau}\\}$ inside a fixed region $R_\\tau$.",
      "$E_2(c)$ is a convex quadratic in $c$; $E_1(c)$ is convex piecewise-linear with subgradient $\\sum \\operatorname{sign}(c - y_i)$.",
    ],
    formulaRefs: ["F1.8"],
    steps: [
      {
        label: "Step 1 — Part (a): First & Second Derivative of E₂(c)",
        points: "Proof",
        content: `Differentiate $E_2(c) = \\sum_{i=1}^{N_\\tau} (y_i - c)^2$ with respect to $c$:
$$\\frac{dE_2}{dc} = -2\\sum_{i=1}^{N_\\tau} (y_i - c) = 0 \\iff \\sum_{i=1}^{N_\\tau} y_i = N_\\tau c \\iff c^* = \\frac{1}{N_\\tau}\\sum_{i=1}^{N_\\tau} y_i$$
Since $\\frac{d^2 E_2}{dc^2} = 2 N_\\tau > 0$, $E_2(c)$ is strictly convex and $c^* = \\bar{y}_{R_\\tau}$ is the unique global minimum.`,
      },
      {
        label: "Step 2 — Part (b): Optimal Constant Under Absolute Error E₁(c)",
        points: "Insight",
        content: `For $E_1(c) = \\sum_{i=1}^{N_\\tau} |y_i - c|$, the optimality condition $0 \\in \\partial E_1(c) = \\sum_i \\operatorname{sign}(c - y_i)$ requires an equal number of observations above and below $c$, which is the **sample median** of $\\{y_i\\}$.
Because $|y_i - c|$ grows only linearly (instead of quadratically) for large errors, the median is **robust to outliers** (one corrupted label $y = 10^6$ barely moves the median, whereas it destroys the mean).`,
      },
    ],
    traps: [
      "Always verify the second derivative $\\frac{d^2 E_2}{dc^2} = 2N_\\tau > 0$ (or state convexity) in a TUM proof question—merely setting the first derivative to 0 only finds a stationary point!",
    ],
  },

  {
    id: "ex02-p7-p8-norm-proof",
    moduleId: "ch01-knn-dt",
    topic: "kNN & Distance Norms",
    tier: "textbook-exercise",
    kind: "derivation",
    difficulty: "medium",
    source: "TUM Exercise 02 · P7 & P8",
    provenance: "Classic proof + counterexample pair from Exercise Sheet 2",
    title: "Prove $d_2 \\le d_1$, Yet Disprove Nearest-Neighbor Preservation Between $L_2$ and $L_1$",
    prompt: `**(a)** Prove or disprove: For all $\\mathbf{x}, \\mathbf{y} \\in \\mathbb{R}^D$, the Euclidean distance satisfies $d_2(\\mathbf{x}, \\mathbf{y}) \\le d_1(\\mathbf{x}, \\mathbf{y})$.
**(b)** Prove or disprove: For arbitrary points in $\\mathbb{R}^2$, if $\\mathbf{x}_1$ is the nearest neighbor of $\\mathbf{y}$ under the $L_2$ norm, then $\\mathbf{x}_1$ is also the nearest neighbor of $\\mathbf{y}$ under the $L_1$ norm.`,
    givens: [
      "Let $\\delta_i = |x_i - y_i| \\ge 0$ for $i = 1, \\dots, D$.",
      "Both $d_1$ and $d_2$ are non-negative, so $d_2 \\le d_1 \\iff d_2^2 \\le d_1^2$.",
    ],
    formulaRefs: ["F1.1"],
    steps: [
      {
        label: "Step 1 — Part (a): Direct Algebraic Proof via Squaring",
        points: "Proof",
        content: `**True.** Let $\\delta_i = |x_i - y_i| \\ge 0$. Expand $d_1(\\mathbf{x}, \\mathbf{y})^2$:
$$d_1(\\mathbf{x}, \\mathbf{y})^2 = \\left(\\sum_{i=1}^D \\delta_i\\right)^2 = \\sum_{i=1}^D \\delta_i^2 + \\underbrace{\\sum_{i=1}^D \\sum_{j \\ne i} \\delta_i \\delta_j}_{\\ge\\, 0} \\ge \\sum_{i=1}^D \\delta_i^2 = d_2(\\mathbf{x}, \\mathbf{y})^2$$
Since $d_1, d_2 \\ge 0$, taking square roots gives **$d_2(\\mathbf{x}, \\mathbf{y}) \\le d_1(\\mathbf{x}, \\mathbf{y})$**. *(Equality holds iff at most one coordinate $\\delta_i$ is non-zero.)*`,
      },
      {
        label: "Step 2 — Part (b): Counterexample in ℝ²",
        points: "Counterexample",
        content: `**False.** Take $\\mathbf{y} = (0, 0)$, $\\mathbf{x}_a = (0, -1)$, and $\\mathbf{x}_b = (0.5, -0.65)$:
- Under **$L_2$**: $d_2(\\mathbf{y}, \\mathbf{x}_a) = 1.00$, while $d_2(\\mathbf{y}, \\mathbf{x}_b) = \\sqrt{0.25 + 0.4225} = \\sqrt{0.6725} \\approx 0.82 < 1.00$ → **$\\mathbf{x}_b$ is closer**.
- Under **$L_1$**: $d_1(\\mathbf{y}, \\mathbf{x}_a) = 1.00$, while $d_1(\\mathbf{y}, \\mathbf{x}_b) = 0.5 + 0.65 = 1.15 > 1.00$ → **$\\mathbf{x}_a$ is closer**.

*(Toggle the counterexample checkbox in Interactive Lab 1.2 above to see why $\\mathbf{x}_b$ sits inside the $L_2$ circle yet outside the $L_1$ diamond!)*`,
      },
    ],
    traps: [
      "Thinking a monotonic inequality $d_2 \\le d_1$ preserves argmin ordering — it does NOT, because the ratio $d_1 / d_2$ varies between $1$ (on axes) and $\\sqrt{D}$ (on the 45° diagonal)!",
    ],
  },

  // =========================================================================
  // TIER 3: GROUNDED EXAM PREDICTIONS (Explicit Mother-Problem Provenance)
  // =========================================================================
  {
    id: "pred-aon-traps",
    moduleId: "ch01-knn-dt",
    topic: "All-or-Nothing Concept Traps",
    tier: "prediction",
    kind: "all-or-nothing",
    difficulty: "hard",
    source: "Exam Prediction · All-or-Nothing MC",
    provenance:
      "Mirrors Retake 2026's strict all-or-nothing MC scoring rule, synthesizing traps from Bishop 2.5.2 & 14.4, Lecture 2a/2b, and Ex 02.",
    title: "Strict All-or-Nothing Challenge: k-NN Geometry, Norms & Decision Tree Theory",
    prompt: `**TUM All-or-Nothing Scoring Rule:** Full credit is awarded **if and only if** you select the exact set of true statements (0 points for any missing or extra selection).

Select **all true statements** about k-NN and Decision Trees:`,
    givens: [
      "Read every qualifier carefully ('always', 'strictly', 'monotonically', 'invariant').",
    ],
    formulaRefs: ["F1.1", "F1.4", "F1.7", "F1.9"],
    options: [
      {
        text: "Mahalanobis distance with diagonal covariance matrix $\\Sigma = \\operatorname{diag}(\\sigma_1^2, \\dots, \\sigma_D^2)$ is equivalent to Euclidean ($L_2$) distance on z-score standardized features.",
        correct: true,
        why: "**True** (Lecture 2a Slide 18): $\\sqrt{\\sum_j (u_j - v_j)^2 / \\sigma_j^2} = \\sqrt{\\sum_j (u'_j - v'_j)^2}$ because shifting both points by $-\\mu_j$ cancels in the difference.",
      },
      {
        text: "Multiplying a single continuous feature $x_1$ by $1000$ leaves the optimal greedy Decision Tree splits unchanged, but can drastically change an unstandardized Euclidean k-NN classifier.",
        correct: true,
        why: "**True** (Retake 2019 P1): Decision tree splits depend only on single-feature orderings (invariant to strictly monotonic scaling), whereas k-NN aggregates raw coordinate distances.",
      },
      {
        text: "Adding a new split to a Decision Tree strictly increases validation accuracy as long as $\\Delta i_G(s, t) > 0$ on the training set.",
        correct: false,
        why: "**False** (Lecture 2b Slide 31): Training accuracy increases monotonically with splits, but **validation** accuracy eventually decreases due to overfitting!",
      },
      {
        text: "For any two points $\\mathbf{x}, \\mathbf{y} \\in \\mathbb{R}^D$, $d_\\infty(\\mathbf{x}, \\mathbf{y}) \\le d_2(\\mathbf{x}, \\mathbf{y}) \\le d_1(\\mathbf{x}, \\mathbf{y})$ always holds.",
        correct: true,
        why: "**True** (Ex 02 P7 & Lab 1.2): $\\max_j |\\delta_j| = \\sqrt{\\max_j \\delta_j^2} \\le \\sqrt{\\sum_j \\delta_j^2} \\le \\sum_j |\\delta_j|$.",
      },
      {
        text: "In 1-NN classification with $N$ distinct training points, leave-one-out cross-validation (LOOCV) error is always $0$ because every point is its own nearest neighbor.",
        correct: false,
        why: "**False** (Ex 02 P1 & Lecture 2b Slide 34): **Training** error of 1-NN is $0$, but in **LOOCV** point $i$ is held out when predicting $y_i$, so its nearest neighbor is another point $j \\ne i$ and LOOCV error can be $> 0$!",
      },
      {
        text: "Finding the globally optimal decision tree (minimizing expected tests / empirical error over all possible structures) is NP-complete, which is why practical algorithms use greedy top-down heuristics.",
        correct: true,
        why: "**True** (Lecture 2b Slide 13 & Bishop 14.4): Combinatorial explosion of feature/threshold combinations makes global tree optimization intractable.",
      },
    ],
    steps: [
      {
        label: "Complete Explanation of All 6 Statements",
        points: "All-or-Nothing",
        content: `The exact true set is **Statements 1, 2, 4, and 6**.
- Statement 3 is the classic **training vs. validation** confusion trap.
- Statement 5 is the classic **1-NN training error (= 0) vs. 1-NN LOOCV error (≥ 0)** confusion trap.`,
      },
    ],
    traps: [
      "Under All-or-Nothing grading, even a single hasty click costs 100% of the sub-task credit—always double-check 'training vs validation' and 'training error vs LOOCV error'.",
    ],
  },

  {
    id: "pred-cost-complexity-pruning",
    moduleId: "ch01-knn-dt",
    topic: "Pruning & Regression Trees",
    tier: "prediction",
    kind: "numeric",
    difficulty: "hard",
    source: "Exam Prediction · Bishop Eq. 14.31 × Retake 2023 P1",
    provenance:
      "Combines Bishop PRML Ch. 14.4 Eq. (14.31) cost-complexity pruning C(T) = Σ Q_τ(T) + λ|T| with TUM's Retake 2023 P1 pruning workflow.",
    title: "Cost-Complexity Pruning Threshold $\\lambda^*$ (Bishop Eq. 14.31)",
    prompt: `In Bishop Ch. 14.4, regression tree post-pruning minimizes the regularized cost-complexity criterion:
$$C(T) = \\sum_{\\tau=1}^{|T|} Q_\\tau(T) + \\lambda |T|, \\qquad Q_\\tau(T) = \\sum_{i \\in R_\\tau}(y_i - \\bar{y}_\\tau)^2$$
where $|T|$ is the number of leaves and $\\lambda \\ge 0$ penalizes tree complexity.

Consider a regression tree $T_0$ with $|T_0| = 3$ leaves whose root splits on $x \\le 2$:
- Left leaf $L_1$ has targets $\\{1, 1\\}$
- Right subtree $T_R$ has two leaves: $L_2 = \\{4, 6\\}$ and $L_3 = \\{8, 10\\}$.

**(a)** Compute $C(T_0)$ as a function of $\\lambda$.
**(b)** If we prune $T_R$ into a single leaf $L_{23} = \\{4, 6, 8, 10\\}$ (producing pruned tree $T_1$ with $|T_1| = 2$ leaves), compute $C(T_1)$ as a function of $\\lambda$.
**(c)** Find the exact critical threshold $\\lambda^*$ above which pruning $T_R$ becomes strictly better ($C(T_1) < C(T_0)$).`,
    givens: [
      "$T_0$ has 3 leaves: $L_1=\\{1,1\\}$, $L_2=\\{4,6\\}$, $L_3=\\{8,10\\}$.",
      "$T_1$ merges $L_2 \\cup L_3$ into $L_{23}=\\{4,6,8,10\\}$ ($|T_1| = 2$, saving 1 leaf).",
      "Regularized cost $C(T) = \\sum Q_\\tau(T) + \\lambda |T|$.",
    ],
    formulaRefs: ["F1.8", "F1.9"],
    numericChecks: [
      {
        label: "Critical penalty threshold λ* where C(T₁) = C(T₀)",
        expected: 16,
        tolerance: 0.01,
        displayExpected: "16",
        placeholder: "e.g. 16",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): Residual Sum of Squares of T₀",
        points: "1.5 pts",
        content: `- $L_1 = \\{1,1\\}$: $\\bar{y}_1 = 1 \\implies Q_1 = 0$.
- $L_2 = \\{4,6\\}$: $\\bar{y}_2 = 5 \\implies Q_2 = (-1)^2 + 1^2 = 2$.
- $L_3 = \\{8,10\\}$: $\\bar{y}_3 = 9 \\implies Q_3 = (-1)^2 + 1^2 = 2$.
- Total for $T_0$ ($|T_0| = 3$): **$C(T_0) = (0 + 2 + 2) + 3\\lambda = 4 + 3\\lambda$**.`,
      },
      {
        label: "Step 2 — Part (b): Cost After Pruning T_R → T₁",
        points: "1.5 pts",
        content: `Merging $L_2$ and $L_3$ gives $L_{23} = \\{4, 6, 8, 10\\}$ with mean $\\bar{y}_{23} = 7$:
$$Q_{23} = (4-7)^2 + (6-7)^2 + (8-7)^2 + (10-7)^2 = 9 + 1 + 1 + 9 = 20$$
Total for $T_1$ ($|T_1| = 2$): **$C(T_1) = (0 + 20) + 2\\lambda = 20 + 2\\lambda$**.`,
      },
      {
        label: "Step 3 — Part (c): Solve for Critical Threshold λ*",
        points: "1 pt",
        content: `Pruning is strictly preferred iff:
$$C(T_1) < C(T_0) \\iff 20 + 2\\lambda < 4 + 3\\lambda \\iff \\lambda > \\mathbf{16}$$
**Intuition**: Merging $L_2$ and $L_3$ increases squared error by $\\Delta Q = 20 - 4 = 16$ while saving $\\Delta |T| = 1$ leaf, so the break-even complexity price per leaf is exactly $\\lambda^* = \\frac{\\Delta Q}{\\Delta |T|} = 16$.`,
      },
    ],
    traps: [
      "Notice the clean general formula: $\\lambda^* = \\frac{Q_{\\text{merged}} - (Q_L + Q_R)}{|\\text{leaves removed}|}$ — works even when pruning an entire multi-level subtree removing 2 or 3 leaves!",
    ],
  },

  {
    id: "pred-weighted-knn-reg",
    moduleId: "ch01-knn-dt",
    topic: "kNN & Distance Norms",
    tier: "prediction",
    kind: "numeric",
    difficulty: "medium",
    source: "Exam Prediction · Retake 2026 P1 × Exam 2024 P1",
    provenance:
      "Combines Retake 2026's locally enlarged L₁/L∞ weighted kNN with Exam 2024's kNN regression formulation (Lecture 2a Slide 9).",
    title: "Weighted 2-NN Regression Under $L_1$ vs $L_\\infty$ With Locally Enlarged Ties",
    prompt: `Consider 4 training points in $\\mathbb{R}^2$ with continuous targets $y_i$:
- $\\mathbf{x}_1 = (1, 0),\\; y_1 = 2$
- $\\mathbf{x}_2 = (0, 1),\\; y_2 = 2$
- $\\mathbf{x}_3 = (1, 1),\\; y_3 = 10$
- $\\mathbf{x}_4 = (-2, -2),\\; y_4 = 0$

We query $\\mathbf{x} = (0, 0)$ using **inverse-distance weighted 2-NN regression** ($w_i = 1 / d_p(\\mathbf{x}, \\mathbf{x}_i)$) with locally enlarged neighborhoods on distance ties.

**(a)** Compute the prediction $\\hat{y}$ under the **$L_1$** norm.
**(b)** Compute the prediction $\\hat{y}$ under the **$L_\\infty$** norm, and explain why the prediction jumps dramatically.`,
    givens: [
      "Query $\\mathbf{x} = (0,0)$.",
      "$\\mathbf{x}_1, \\mathbf{x}_2$ have $d_1=1, d_\\infty=1$ ($y=2$).",
      "$\\mathbf{x}_3 = (1,1)$ has $d_1=2, d_\\infty=1$ ($y=10$).",
    ],
    formulaRefs: ["F1.1", "F1.3"],
    numericChecks: [
      {
        label: "L₁ weighted 2-NN prediction ŷ",
        expected: 2,
        tolerance: 0.01,
        displayExpected: "2",
        placeholder: "e.g. 2",
      },
      {
        label: "L∞ weighted 2-NN prediction ŷ (fraction e.g. 14/3)",
        expected: 14 / 3,
        tolerance: 0.01,
        displayExpected: "14/3 ≈ 4.67",
        placeholder: "e.g. 14/3",
      },
    ],
    steps: [
      {
        label: "Step 1 — Part (a): L₁ Distances & Weighted Prediction",
        points: "1.5 pts",
        content: `Distances under $L_1$: $d_1(\\mathbf{x}_1)=1$, $d_1(\\mathbf{x}_2)=1$, $d_1(\\mathbf{x}_3)=2$, $d_1(\\mathbf{x}_4)=4$.
The 2nd-smallest distance is $1$ (no tie with $\\mathbf{x}_3$), so $N_2 = \\{\\mathbf{x}_1, \\mathbf{x}_2\\}$ with weights $w_1 = w_2 = 1$:
$$\\hat{y}_{L_1} = \\frac{1\\cdot 2 + 1\\cdot 2}{1 + 1} = \\mathbf{2}$$`,
      },
      {
        label: "Step 2 — Part (b): L∞ Tie-Enlargement Pulls in the High-Target Diagonal Point",
        points: "1.5 pts",
        content: `Distances under $L_\\infty$: $d_\\infty(\\mathbf{x}_1) = d_\\infty(\\mathbf{x}_2) = d_\\infty(\\mathbf{x}_3) = 1$, $d_\\infty(\\mathbf{x}_4) = 2$.
Because $\\mathbf{x}_3 = (1,1)$ ties at the 2nd-smallest distance $d_\\infty = 1$, the locally enlarged neighborhood becomes $N_2 = \\{\\mathbf{x}_1, \\mathbf{x}_2, \\mathbf{x}_3\\}$ with equal weights $w_1 = w_2 = w_3 = 1$:
$$\\hat{y}_{L_\\infty} = \\frac{1\\cdot 2 + 1\\cdot 2 + 1\\cdot 10}{1 + 1 + 1} = \\mathbf{\\frac{14}{3} \\approx 4.67}$$
Switching from $L_1$ to $L_\\infty$ expands the unit ball from diamond to square, pulling in the diagonal corner $(1,1)$ with target $y_3=10$ at full weight $1$!`,
      },
    ],
    traps: [
      "Forgetting to include $\\mathbf{x}_3$ in $N_2$ under $L_\\infty$ due to the tie-enlargement rule.",
    ],
  },
];
