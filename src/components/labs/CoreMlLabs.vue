<template>
  <!-- ===================================================================== -->
  <!-- LAB 2.1: BAYESIAN BETA-BINOMIAL PRIOR x LIKELIHOOD -> POSTERIOR       -->
  <!-- ===================================================================== -->
  <div v-if="labId === 'prob-bayes-lab'" class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 2.1</span>
        <h3 class="lab-title">Bayesian Inference: Prior × Likelihood → Posterior (Beta–Binomial)</h3>
      </div>
      <div class="seg-group">
        <button type="button" class="seg-btn" @click="setBetaPreset(1, 1, 7, 3)">Flat Prior (MLE=MAP)</button>
        <button type="button" class="seg-btn" @click="setBetaPreset(5, 5, 7, 3)">Strong Prior (Shrinkage)</button>
        <button type="button" class="seg-btn" @click="setBetaPreset(5, 5, 35, 15)">Large N (Data Wins)</button>
      </div>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg viewBox="0 0 380 230" class="viz-svg">
          <line x1="36" y1="196" x2="360" y2="196" class="ax" />
          <line x1="36" y1="18" x2="36" y2="196" class="ax" />
          <!-- Prior curve (dashed muted) -->
          <polyline :points="betaPriorPts" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 3" />
          <!-- Likelihood curve (scaled) -->
          <polyline :points="betaLikPts" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="2 3" />
          <!-- Posterior curve (solid TUM blue) -->
          <polyline :points="betaPostPts" fill="none" stroke="#3070b3" stroke-width="2.8" />
          <!-- MLE & MAP vertical markers -->
          <line :x1="bx(mleTheta)" y1="22" :x2="bx(mleTheta)" y2="196" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="3 3" />
          <line :x1="bx(mapTheta)" y1="22" :x2="bx(mapTheta)" y2="196" stroke="#3070b3" stroke-width="1.6" />
          <circle :cx="bx(mapTheta)" :cy="196" r="4.5" fill="#3070b3" />
          <circle :cx="bx(mleTheta)" :cy="196" r="4" fill="#dc2626" />
          <g font-size="9.5" fill="#64748b" font-family="monospace">
            <text x="36" y="212" text-anchor="middle">0.0</text>
            <text x="198" y="212" text-anchor="middle">0.5</text>
            <text x="360" y="212" text-anchor="middle">1.0</text>
            <text x="198" y="225" text-anchor="middle">Parameter θ ∈ [0, 1]</text>
          </g>
        </svg>
        <div class="legend-strip">
          <span><i class="sw" style="background:#94a3b8"></i>Prior Beta({{ a0 }}, {{ b0 }})</span>
          <span><i class="sw" style="background:#dc2626"></i>Likelihood (MLE = {{ mleTheta.toFixed(2) }})</span>
          <span><i class="sw" style="background:#3070b3"></i>Posterior Beta({{ a0 + heads }}, {{ b0 + tails }})</span>
        </div>
      </div>

      <div class="ctrl-stack">
        <div class="ctrl-row">
          <label>Prior pseudo-heads <code>a = {{ a0 }}</code></label>
          <input v-model.number="a0" type="range" min="1" max="15" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Prior pseudo-tails <code>b = {{ b0 }}</code></label>
          <input v-model.number="b0" type="range" min="1" max="15" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Observed Heads <code>N₁ = {{ heads }}</code></label>
          <input v-model.number="heads" type="range" min="0" max="40" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Observed Tails <code>N₀ = {{ tails }}</code></label>
          <input v-model.number="tails" type="range" min="0" max="40" step="1" class="slider" />
        </div>

        <div class="metrics-strip">
          <div class="m-chip"><span>MLE</span><strong>{{ mleTheta.toFixed(3) }}</strong></div>
          <div class="m-chip"><span>MAP</span><strong>{{ mapTheta.toFixed(3) }}</strong></div>
          <div class="m-chip"><span>Post Mean</span><strong>{{ postMean.toFixed(3) }}</strong></div>
        </div>
        <p class="lab-note">
          Watch how <strong>MAP sits between the Prior mode and MLE</strong>. Set <code>a = b = 1</code> (Uniform prior) → MAP equals MLE exactly. Increase total data <code>N₁ + N₀</code> → the prior washes out and Posterior concentrates around MLE.
        </p>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- LAB 3.1: POLYNOMIAL RIDGE REGRESSION & BIAS-VARIANCE TRADEOFF         -->
  <!-- ===================================================================== -->
  <div v-else-if="labId === 'ridge-bias-lab'" class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 3.1</span>
        <h3 class="lab-title">Polynomial Basis, Ridge λ Regularization &amp; Bias–Variance</h3>
      </div>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg viewBox="0 0 380 230" class="viz-svg">
          <line x1="34" y1="196" x2="362" y2="196" class="ax" />
          <line x1="34" y1="16" x2="34" y2="196" class="ax" />
          <!-- True sine wave -->
          <polyline :points="trueSinePts" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="5 3" />
          <!-- Fitted Ridge polynomial -->
          <polyline :points="ridgeFitPts" fill="none" stroke="#3070b3" stroke-width="2.6" />
          <!-- Training data -->
          <circle
            v-for="(pt, i) in regData"
            :key="i"
            :cx="rx(pt.x)"
            :cy="ry(pt.y)"
            r="4.8"
            fill="#141413"
            stroke="#ffffff"
            stroke-width="1.6"
          />
        </svg>
        <div class="legend-strip">
          <span><i class="sw" style="background:#94a3b8"></i>True sin(2πx)</span>
          <span><i class="sw" style="background:#3070b3"></i>Ridge fit (M={{ deg }}, λ={{ lambdaVal.toExponential(1) }})</span>
        </div>
      </div>

      <div class="ctrl-stack">
        <div class="ctrl-row">
          <label>Polynomial Degree <code>M = {{ deg }}</code></label>
          <input v-model.number="deg" type="range" min="1" max="8" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Ridge Penalty <code>log₁₀(λ) = {{ logLam.toFixed(1) }}</code></label>
          <input v-model.number="logLam" type="range" min="-6" max="1" step="0.2" class="slider" />
        </div>

        <div class="metrics-strip">
          <div class="m-chip"><span>Train MSE</span><strong>{{ ridgeMetrics.trainMse.toFixed(3) }}</strong></div>
          <div class="m-chip"><span>Test MSE</span><strong>{{ ridgeMetrics.testMse.toFixed(3) }}</strong></div>
          <div class="m-chip"><span>‖w‖₂ Norm</span><strong>{{ ridgeMetrics.wNorm.toFixed(2) }}</strong></div>
        </div>
        <p class="lab-note">
          At <code>M = 8</code> and tiny <code>λ = 10⁻⁶</code>, training MSE drops near 0 while <strong>‖w‖₂ explodes</strong> (wild oscillations = high variance). Raising <code>λ</code> adds <code>λI</code> to <code>ΦᵀΦ</code>, shrinking weights and rescuing test MSE!
        </p>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- LAB 4.1: GENERATIVE LDA/QDA CONTOURS VS LOGISTIC SIGMOID              -->
  <!-- ===================================================================== -->
  <div v-else-if="labId === 'linclf-boundary-lab'" class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 4.1</span>
        <h3 class="lab-title">Generative Classifiers (LDA vs QDA) &amp; Log-Odds Boundary</h3>
      </div>
      <div class="seg-group">
        <button type="button" class="seg-btn" :class="{ active: clfMode === 'lda' }" @click="clfMode = 'lda'">
          Shared Σ (Linear LDA)
        </button>
        <button type="button" class="seg-btn" :class="{ active: clfMode === 'qda' }" @click="clfMode = 'qda'">
          Different Σ (Quadratic QDA)
        </button>
      </div>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg viewBox="0 0 380 230" class="viz-svg">
          <line x1="32" y1="196" x2="360" y2="196" class="ax" />
          <line x1="32" y1="16" x2="32" y2="196" class="ax" />
          <!-- Class 0 weighted density pi0 * p(x|y=0) -->
          <polyline :points="clfPts0" fill="none" stroke="#2563eb" stroke-width="2.4" />
          <!-- Class 1 weighted density pi1 * p(x|y=1) -->
          <polyline :points="clfPts1" fill="none" stroke="#dc2626" stroke-width="2.4" />
          <!-- Posterior sigmoid p(y=1|x) -->
          <polyline :points="clfPostPts" fill="none" stroke="#141413" stroke-width="1.8" stroke-dasharray="4 3" />
          <!-- Decision boundary x* where p(y=1|x)=0.5 -->
          <line
            v-for="(bxv, i) in clfCrossings"
            :key="i"
            :x1="cx(bxv)"
            y1="18"
            :x2="cx(bxv)"
            y2="196"
            stroke="#059669"
            stroke-width="2"
          />
          <text x="196" y="218" text-anchor="middle" font-size="10" fill="#64748b" font-family="monospace">
            Feature x ∈ [-4, 6] · Green lines = Decision boundaries p(y=1|x) = 0.5
          </text>
        </svg>
      </div>

      <div class="ctrl-stack">
        <div class="ctrl-row">
          <label>Class 1 Prior <code>π₁ = {{ pi1.toFixed(2) }}</code> (shifts log-odds bias)</label>
          <input v-model.number="pi1" type="range" min="0.1" max="0.9" step="0.05" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Class 1 Std Dev <code>σ₁ = {{ clfMode === 'lda' ? '1.00 (tied to σ₀)' : sigma1.toFixed(2) }}</code></label>
          <input v-model.number="sigma1" type="range" min="0.5" max="2.4" step="0.1" class="slider" :disabled="clfMode === 'lda'" />
        </div>
        <div class="metrics-strip">
          <div class="m-chip"><span>Boundary Type</span><strong>{{ clfCrossings.length <= 1 ? 'Linear (1 root)' : `Quadratic (${clfCrossings.length} roots)` }}</strong></div>
          <div class="m-chip"><span>Crossings x*</span><strong>{{ clfCrossings.map(v => v.toFixed(2)).join(', ') || 'none' }}</strong></div>
        </div>
        <p class="lab-note">
          When <code>σ₀ = σ₁</code> (LDA), the quadratic <code>x²</code> terms cancel in <code>log(p(x|1)/p(x|0))</code>, yielding a <strong>single linear boundary</strong>. Changing <code>π₁</code> only shifts the intercept. Once <code>σ₁ ≠ σ₀</code> (QDA), <code>x²</code> survives and creates <strong>two decision boundaries</strong>!
        </p>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- LAB 5.1: CONVEX OPTIMIZATION — STEP SIZE & CONDITION NUMBER           -->
  <!-- ===================================================================== -->
  <div v-else class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 5.1</span>
        <h3 class="lab-title">Gradient Descent Convergence: Step Size η &amp; Condition Number κ</h3>
      </div>
      <div class="seg-group">
        <button type="button" class="seg-btn" @click="setGdPreset(6, 2 / 7)">Optimal η = 2/(L+μ)</button>
        <button type="button" class="seg-btn" @click="setGdPreset(12, 0.14)">Narrow Valley Zig-Zag</button>
        <button type="button" class="seg-btn" @click="setGdPreset(6, 0.38)">Diverge (η &gt; 2/L)</button>
      </div>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg viewBox="0 0 360 230" class="viz-svg">
          <!-- Elliptical level sets of f(x,y) = 0.5*(x^2 + kappa*y^2) -->
          <ellipse v-for="r in [22, 46, 74, 106, 140]" :key="r" cx="180" cy="115" :rx="r" :ry="r / Math.sqrt(kappa)" fill="none" stroke="#e2e8f0" stroke-width="1.2" />
          <circle cx="180" cy="115" r="4" fill="#059669" />
          <!-- GD trajectory -->
          <polyline :points="gdPath" fill="none" stroke="#3070b3" stroke-width="2.2" />
          <circle v-for="(pt, i) in gdDots" :key="i" :cx="pt.x" :cy="pt.y" r="3" :fill="i === 0 ? '#dc2626' : '#3070b3'" />
        </svg>
        <div class="legend-strip">
          <span>Max stable step <code>η &lt; 2/L = {{ (2 / kappa).toFixed(3) }}</code></span>
          <span :style="{ color: gdDiverges ? '#dc2626' : '#059669', fontWeight: 600 }">
            {{ gdDiverges ? "Diverging! (η > 2/L)" : "Converging" }}
          </span>
        </div>
      </div>

      <div class="ctrl-stack">
        <div class="ctrl-row">
          <label>Condition Number <code>κ = L/μ = {{ kappa }}</code></label>
          <input v-model.number="kappa" type="range" min="1" max="14" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Learning Rate <code>η = {{ eta.toFixed(3) }}</code></label>
          <input v-model.number="eta" type="range" min="0.02" max="0.6" step="0.01" class="slider" />
        </div>
        <div class="metrics-strip">
          <div class="m-chip"><span>Strong Convexity μ</span><strong>1.0</strong></div>
          <div class="m-chip"><span>Smoothness L</span><strong>{{ kappa.toFixed(1) }}</strong></div>
          <div class="m-chip"><span>Final f(x₁₅)</span><strong>{{ gdDiverges ? '∞ (diverged)' : gdFinalLoss.toFixed(3) }}</strong></div>
        </div>
        <p class="lab-note">
          For quadratic <code>f(x) = ½(x₁² + κx₂²)</code>, Hessian eigenvalues are <code>μ = 1</code> and <code>L = κ</code>. High condition number <code>κ</code> stretches contours into a narrow valley causing zig-zagging; exceeding <code>η &gt; 2/L</code> triggers divergence!
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

defineProps<{
  labId: "prob-bayes-lab" | "ridge-bias-lab" | "linclf-boundary-lab" | "convex-gd-lab";
}>();

// ---- Lab 2.1: Beta-Binomial ----
const a0 = ref(2);
const b0 = ref(2);
const heads = ref(7);
const tails = ref(3);

function setBetaPreset(a: number, b: number, h: number, t: number) {
  a0.value = a;
  b0.value = b;
  heads.value = h;
  tails.value = t;
}

const mleTheta = computed(() => {
  const n = heads.value + tails.value;
  return n === 0 ? 0.5 : heads.value / n;
});
const mapTheta = computed(() => {
  const ap = a0.value + heads.value;
  const bp = b0.value + tails.value;
  if (ap <= 1 && bp <= 1) return mleTheta.value;
  return Math.max(0, Math.min(1, (ap - 1) / Math.max(1e-6, ap + bp - 2)));
});
const postMean = computed(() => (a0.value + heads.value) / (a0.value + b0.value + heads.value + tails.value));

function bx(t: number) {
  return 36 + t * 324;
}
function betaCurve(a: number, b: number) {
  const vals: number[] = [];
  const N = 80;
  let mx = 1e-9;
  for (let i = 0; i <= N; i++) {
    const t = Math.max(0.005, Math.min(0.995, i / N));
    const logv = (a - 1) * Math.log(t) + (b - 1) * Math.log(1 - t);
    vals.push(logv);
  }
  const maxLog = Math.max(...vals);
  const norm = vals.map((lv) => Math.exp(lv - maxLog));
  mx = Math.max(...norm, 1e-9);
  return norm.map((v, i) => `${bx(i / N).toFixed(1)},${(196 - (v / mx) * 165).toFixed(1)}`).join(" ");
}
const betaPriorPts = computed(() => betaCurve(a0.value, b0.value));
const betaLikPts = computed(() => betaCurve(heads.value + 1, tails.value + 1));
const betaPostPts = computed(() => betaCurve(a0.value + heads.value, b0.value + tails.value));

// ---- Lab 3.1: Polynomial Ridge Regression ----
const deg = ref(6);
const logLam = ref(-3);
const lambdaVal = computed(() => Math.pow(10, logLam.value));

const regData = [
  { x: 0.05, y: 0.42 }, { x: 0.16, y: 0.92 }, { x: 0.28, y: 0.85 },
  { x: 0.41, y: 0.45 }, { x: 0.52, y: -0.22 }, { x: 0.65, y: -0.95 },
  { x: 0.77, y: -0.78 }, { x: 0.89, y: -0.58 }, { x: 0.96, y: 0.08 },
];

function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let piv = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
    [M[i], M[piv]] = [M[piv], M[i]];
    const diag = M[i][i] || 1e-12;
    for (let c = i; c <= n; c++) M[i][c] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = M[r][i];
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
    }
  }
  return M.map((row) => row[n]);
}

const ridgeWeights = computed(() => {
  const m = deg.value + 1;
  const lam = lambdaVal.value;
  const Phi = regData.map((pt) => Array.from({ length: m }, (_, k) => Math.pow(pt.x, k)));
  const A = Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (_, j) => {
      let s = 0;
      for (let r = 0; r < Phi.length; r++) s += Phi[r][i] * Phi[r][j];
      return s + (i === j && i > 0 ? lam : i === j ? 1e-9 : 0);
    })
  );
  const b = Array.from({ length: m }, (_, i) =>
    regData.reduce((acc, pt, r) => acc + Phi[r][i] * pt.y, 0)
  );
  return solveLinear(A, b);
});

function evalPoly(w: number[], x: number) {
  let s = 0;
  for (let i = 0; i < w.length; i++) s += w[i] * Math.pow(x, i);
  return s;
}
function rx(x: number) {
  return 34 + x * 328;
}
function ry(y: number) {
  return 106 - Math.max(-1.6, Math.min(1.6, y)) * 55;
}
const trueSinePts = Array.from({ length: 70 }, (_, i) => {
  const x = i / 69;
  return `${rx(x).toFixed(1)},${ry(Math.sin(2 * Math.PI * x)).toFixed(1)}`;
}).join(" ");

const ridgeFitPts = computed(() =>
  Array.from({ length: 70 }, (_, i) => {
    const x = i / 69;
    return `${rx(x).toFixed(1)},${ry(evalPoly(ridgeWeights.value, x)).toFixed(1)}`;
  }).join(" ")
);

const ridgeMetrics = computed(() => {
  const w = ridgeWeights.value;
  const trainMse = regData.reduce((a, p) => a + Math.pow(evalPoly(w, p.x) - p.y, 2), 0) / regData.length;
  let testErr = 0;
  for (let i = 0; i < 40; i++) {
    const x = i / 39;
    testErr += Math.pow(evalPoly(w, x) - Math.sin(2 * Math.PI * x), 2);
  }
  const wNorm = Math.sqrt(w.reduce((a, v) => a + v * v, 0));
  return { trainMse, testMse: testErr / 40, wNorm };
});

// ---- Lab 4.1: LDA vs QDA ----
const clfMode = ref<"lda" | "qda">("lda");
const pi1 = ref(0.5);
const sigma1 = ref(1.8);

function gauss(x: number, mu: number, s: number) {
  return (1 / (Math.sqrt(2 * Math.PI) * s)) * Math.exp(-0.5 * Math.pow((x - mu) / s, 2));
}
function cx(x: number) {
  return 32 + ((x + 4) / 10) * 328;
}
function cy(v: number) {
  return Math.max(14, 196 - v * 340);
}
const clfS1 = computed(() => (clfMode.value === "lda" ? 1.0 : sigma1.value));

const clfPts0 = computed(() =>
  Array.from({ length: 80 }, (_, i) => {
    const x = -4 + (i / 79) * 10;
    return `${cx(x).toFixed(1)},${cy((1 - pi1.value) * gauss(x, 0, 1.0)).toFixed(1)}`;
  }).join(" ")
);
const clfPts1 = computed(() =>
  Array.from({ length: 80 }, (_, i) => {
    const x = -4 + (i / 79) * 10;
    return `${cx(x).toFixed(1)},${cy(pi1.value * gauss(x, 2.2, clfS1.value)).toFixed(1)}`;
  }).join(" ")
);
const clfPostPts = computed(() =>
  Array.from({ length: 80 }, (_, i) => {
    const x = -4 + (i / 79) * 10;
    const j0 = (1 - pi1.value) * gauss(x, 0, 1.0);
    const j1 = pi1.value * gauss(x, 2.2, clfS1.value);
    const p1 = j1 / (j0 + j1 + 1e-12);
    return `${cx(x).toFixed(1)},${(196 - p1 * 168).toFixed(1)}`;
  }).join(" ")
);
const clfCrossings = computed(() => {
  const roots: number[] = [];
  let prevDiff = 0;
  for (let i = 0; i <= 200; i++) {
    const x = -4 + (i / 200) * 10;
    const diff = pi1.value * gauss(x, 2.2, clfS1.value) - (1 - pi1.value) * gauss(x, 0, 1.0);
    if (i > 0 && prevDiff * diff <= 0) roots.push(x);
    prevDiff = diff;
  }
  return roots.slice(0, 3);
});

// ---- Lab 5.1: Convex GD ----
const kappa = ref(6);
const eta = ref(0.24);

function setGdPreset(k: number, step: number) {
  kappa.value = k;
  eta.value = Number(step.toFixed(3));
}

const gdTrace = computed(() => {
  let x = 2.4;
  let y = 0.85;
  const pts = [{ x, y }];
  for (let t = 0; t < 15; t++) {
    const gx = x;
    const gy = kappa.value * y;
    x -= eta.value * gx;
    y -= eta.value * gy;
    if (!Number.isFinite(x) || Math.abs(x) > 50 || Math.abs(y) > 50) break;
    pts.push({ x, y });
  }
  return pts;
});
const gdDots = computed(() =>
  gdTrace.value.map((p) => ({
    x: Math.max(8, Math.min(352, 180 + p.x * 58)),
    y: Math.max(8, Math.min(222, 115 - p.y * 90)),
  }))
);
const gdPath = computed(() => gdDots.value.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
const gdDiverges = computed(() => eta.value > 2 / kappa.value);
const gdFinalLoss = computed(() => {
  const last = gdTrace.value[gdTrace.value.length - 1];
  return 0.5 * (last.x * last.x + kappa.value * last.y * last.y);
});
</script>

<style scoped>
.lab-2col {
  display: grid;
  grid-template-columns: minmax(260px, 1.15fr) minmax(0, 1fr);
  gap: 1.35rem;
  align-items: center;
}
@media (max-width: 780px) {
  .lab-2col {
    grid-template-columns: 1fr;
  }
}
.svg-card {
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.65rem;
}
.viz-svg {
  width: 100%;
  height: auto;
  display: block;
}
.ax {
  stroke: #cbd5e1;
  stroke-width: 1.2;
}
.legend-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.9rem;
  justify-content: center;
  margin-top: 0.45rem;
  font-size: 0.74rem;
  color: var(--ink-secondary);
}
.sw {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 2px;
  margin-right: 0.3rem;
}
.ctrl-stack {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.ctrl-row {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--ink-secondary);
}
.slider {
  width: 100%;
  accent-color: var(--tum-blue);
  cursor: pointer;
}
.metrics-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
  gap: 0.5rem;
}
.m-chip {
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 0.5rem 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}
.m-chip span {
  font-size: 0.69rem;
  color: var(--ink-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 600;
}
.m-chip strong {
  font-family: var(--font-mono);
  font-size: 0.88rem;
  color: var(--ink-primary);
}
.lab-note {
  margin: 0;
  font-size: 0.82rem;
  color: var(--ink-secondary);
  line-height: 1.55;
}
</style>
