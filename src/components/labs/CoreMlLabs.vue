<template>
  <!-- ===================================================================== -->
  <!-- LAB 2.1: BAYESIAN BETA-BINOMIAL PRIOR x LIKELIHOOD -> POSTERIOR       -->
  <!-- ===================================================================== -->
  <div v-if="labId === 'prob-bayes-lab'" class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 2.1</span>
        <h3 class="lab-title">Coin-Flip Bayesian Lab: Prior × Likelihood → Posterior (Beta–Binomial)</h3>
      </div>
      <div class="seg-group" role="group" aria-label="Beta-Binomial presets">
        <button
          v-for="pr in betaPresets"
          :key="pr.id"
          type="button"
          class="seg-btn"
          :class="{ active: activeBetaPreset === pr.id }"
          @click="setBetaPreset(pr.a, pr.b, pr.h, pr.t)"
        >
          {{ pr.label }}
        </button>
      </div>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg
          viewBox="0 0 400 248"
          class="viz-svg"
          role="img"
          aria-label="True probability density plot comparing Beta prior, scaled likelihood, and Beta posterior over coin bias theta"
          @mousemove="onBetaHover"
          @mouseleave="hoverTheta = null"
        >
          <!-- Horizontal gridlines & true density Y-axis ticks -->
          <g v-for="tk in betaYTicks" :key="tk.val">
            <line x1="42" :y1="tk.y" x2="380" :y2="tk.y" stroke="#e2e8f0" stroke-width="0.9" stroke-dasharray="3 3" />
            <text x="36" :y="tk.y + 3.5" text-anchor="end" font-size="9" fill="#64748b" font-family="monospace">{{ tk.label }}</text>
          </g>
          <!-- Axes -->
          <line x1="42" y1="204" x2="380" y2="204" class="ax" />
          <line x1="42" y1="22" x2="42" y2="204" class="ax" />

          <!-- Shaded Posterior & Prior regions (true density scale!) -->
          <path :d="betaPriorArea" fill="rgba(100,116,139,0.10)" />
          <path :d="betaPostArea" fill="rgba(48,112,179,0.15)" />

          <!-- Prior curve (true PDF, dashed slate) -->
          <polyline :points="betaPriorPts" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4" />
          <!-- Posterior curve (true PDF, solid TUM blue) -->
          <polyline :points="betaPostPts" fill="none" stroke="#3070b3" stroke-width="2.8" />
          <!-- Likelihood curve (scaled to posterior peak so shape is directly comparable, drawn on top with crisp dashes) -->
          <polyline
            v-if="totalFlips > 0"
            :points="betaLikPts"
            fill="none"
            stroke="#dc2626"
            stroke-width="2"
            stroke-dasharray="3 3"
          />

          <!-- Vertical estimate markers: MLE, MAP, Posterior Mean -->
          <template v-if="mleTheta !== null">
            <line :x1="bx(mleTheta)" y1="26" :x2="bx(mleTheta)" y2="204" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="3 3" />
            <circle :cx="bx(mleTheta)" :cy="204" r="4" fill="#dc2626" />
          </template>
          <template v-if="mapTheta !== null">
            <line :x1="bx(mapTheta)" y1="26" :x2="bx(mapTheta)" y2="204" stroke="#3070b3" stroke-width="1.8" />
            <circle :cx="bx(mapTheta)" :cy="204" r="4.5" fill="#3070b3" />
          </template>
          <line :x1="bx(postMean)" y1="36" :x2="bx(postMean)" y2="204" stroke="#059669" stroke-width="1.4" stroke-dasharray="2 2" />
          <circle :cx="bx(postMean)" :cy="204" r="3.6" fill="#059669" />

          <!-- Non-overlapping top callout badges for MLE / MAP / Mean -->
          <g v-for="tag in betaMarkerTags" :key="tag.id" font-size="9" font-weight="700" font-family="monospace">
            <rect :x="tag.x - 19" :y="tag.y - 9" width="38" height="12" rx="3" :fill="tag.bg" />
            <text :x="tag.x" :y="tag.y" text-anchor="middle" :fill="tag.color">{{ tag.label }}</text>
          </g>

          <!-- Interactive hover crosshair -->
          <g v-if="hoverTheta !== null">
            <line :x1="bx(hoverTheta)" y1="22" :x2="bx(hoverTheta)" y2="204" stroke="#0f172a" stroke-width="1" stroke-dasharray="2 2" opacity="0.55" />
            <circle :cx="bx(hoverTheta)" :cy="by(betaPdf(hoverTheta, a0 + heads, b0 + tails))" r="4" fill="#3070b3" stroke="#fff" stroke-width="1.5" />
            <circle :cx="bx(hoverTheta)" :cy="by(betaPdf(hoverTheta, a0, b0))" r="3.5" fill="#64748b" stroke="#fff" stroke-width="1.2" />
          </g>

          <!-- Axis tick labels -->
          <g font-size="9.5" fill="#64748b" font-family="monospace">
            <text x="42" y="219" text-anchor="middle">0.0</text>
            <text x="126.5" y="219" text-anchor="middle">0.25</text>
            <text x="211" y="219" text-anchor="middle">0.5</text>
            <text x="295.5" y="219" text-anchor="middle">0.75</text>
            <text x="380" y="219" text-anchor="middle">1.0</text>
            <text x="211" y="236" text-anchor="middle">Coin bias θ = P(Heads) ∈ [0, 1]</text>
            <text x="12" y="114" text-anchor="middle" transform="rotate(-90 12 114)">Density p(θ)</text>
          </g>
        </svg>

        <div class="hover-readout">
          <template v-if="hoverTheta !== null">
            At <code>θ = {{ hoverTheta.toFixed(2) }}</code> ·
            Prior <code>{{ betaPdf(hoverTheta, a0, b0).toFixed(2) }}</code> ·
            Posterior <code>{{ betaPdf(hoverTheta, a0 + heads, b0 + tails).toFixed(2) }}</code>
          </template>
          <template v-else>
            Hover over the curve to inspect true densities · Y-axis scales automatically as confidence grows!
          </template>
        </div>

        <div class="legend-strip">
          <span><i class="sw" style="background:#64748b"></i>Prior Beta({{ a0 }}, {{ b0 }})</span>
          <span v-if="totalFlips > 0"><i class="sw" style="background:#dc2626"></i>Likelihood (scaled shape)</span>
          <span><i class="sw" style="background:#3070b3"></i>Posterior Beta({{ a0 + heads }}, {{ b0 + tails }})</span>
          <span><i class="sw" style="background:#059669"></i>Post. Mean (Next Flip)</span>
        </div>
      </div>

      <div class="ctrl-stack">
        <!-- Quick Coin Flip Buttons -->
        <div class="flip-bar">
          <span class="flip-lbl">Try flipping live:</span>
          <button type="button" class="flip-btn head" :disabled="heads >= 50" @click="heads = Math.min(50, heads + 1)">+1 Head</button>
          <button type="button" class="flip-btn tail" :disabled="tails >= 50" @click="tails = Math.min(50, tails + 1)">+1 Tail</button>
          <button type="button" class="flip-btn reset" @click="heads = 0; tails = 0">Clear flips</button>
        </div>

        <div class="ctrl-row">
          <label>Prior Beta parameter <code>a = {{ a0 }}</code> <span class="ctrl-hint">({{ a0 - 1 }} imaginary heads)</span></label>
          <input v-model.number="a0" type="range" min="1" max="15" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Prior Beta parameter <code>b = {{ b0 }}</code> <span class="ctrl-hint">({{ b0 - 1 }} imaginary tails)</span></label>
          <input v-model.number="b0" type="range" min="1" max="15" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Observed Heads <code>N₁ = {{ heads }}</code></label>
          <input v-model.number="heads" type="range" min="0" max="50" step="1" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Observed Tails <code>N₀ = {{ tails }}</code> <span class="ctrl-hint">(Total N = {{ totalFlips }})</span></label>
          <input v-model.number="tails" type="range" min="0" max="50" step="1" class="slider" />
        </div>

        <div class="metrics-strip">
          <div class="m-chip">
            <span>MLE (Data only)</span>
            <strong style="color:#dc2626">{{ mleTheta === null ? '— (N=0)' : mleTheta.toFixed(3) }}</strong>
          </div>
          <div class="m-chip">
            <span>MAP (Posterior peak)</span>
            <strong style="color:#3070b3">{{ mapTheta === null ? 'Any [0,1]' : mapTheta.toFixed(3) }}</strong>
          </div>
          <div class="m-chip">
            <span>P(next = H | D)</span>
            <strong style="color:#059669">{{ postMean.toFixed(3) }}</strong>
          </div>
        </div>

        <div class="live-eq-box">
          <div>
            <strong style="color:#dc2626">MLE</strong> = N₁ / N =
            <template v-if="totalFlips > 0"><code>{{ heads }} / {{ totalFlips }} = {{ mleTheta!.toFixed(3) }}</code></template>
            <template v-else><code>undefined (flip a coin!)</code></template>
          </div>
          <div>
            <strong style="color:#3070b3">MAP</strong> = (N₁ + a − 1) / (N + a + b − 2) =
            <template v-if="mapTheta !== null"><code>{{ a0 + heads - 1 }} / {{ a0 + b0 + totalFlips - 2 }} = {{ mapTheta.toFixed(3) }}</code></template>
            <template v-else><code>flat Beta(1,1) — every θ ∈ [0,1] ties</code></template>
          </div>
          <div>
            <strong style="color:#059669">Predictive</strong> = (N₁ + a) / (N + a + b) =
            <code>{{ a0 + heads }} / {{ a0 + b0 + totalFlips }} = {{ postMean.toFixed(3) }}</code>
          </div>
        </div>

        <p class="lab-note">{{ betaTakeaway }}</p>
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

// ---- Lab 2.1: Beta-Binomial (True Density Scale + Live Coin Flips) ----
const a0 = ref(2);
const b0 = ref(2);
const heads = ref(7);
const tails = ref(3);
const hoverTheta = ref<number | null>(null);

const betaPresets = [
  { id: "three-heads", label: "3 Heads (MLE Overfits)", a: 2, b: 2, h: 3, t: 0 },
  { id: "flat", label: "Flat Prior (MAP = MLE)", a: 1, b: 1, h: 7, t: 3 },
  { id: "strong", label: "Strong Prior (Pulls MAP)", a: 6, b: 6, h: 7, t: 3 },
  { id: "large-n", label: "Large N=50 (Data Wins)", a: 6, b: 6, h: 35, t: 15 },
] as const;

const activeBetaPreset = computed(() => {
  const hit = betaPresets.find(
    (p) => p.a === a0.value && p.b === b0.value && p.h === heads.value && p.t === tails.value
  );
  return hit?.id ?? null;
});

function setBetaPreset(a: number, b: number, h: number, t: number) {
  a0.value = a;
  b0.value = b;
  heads.value = h;
  tails.value = t;
}

const totalFlips = computed(() => heads.value + tails.value);

const mleTheta = computed<number | null>(() => {
  const n = totalFlips.value;
  return n === 0 ? null : heads.value / n;
});

const mapTheta = computed<number | null>(() => {
  const ap = a0.value + heads.value;
  const bp = b0.value + tails.value;
  if (ap === 1 && bp === 1) return null; // Flat Uniform(0,1): every theta ties
  if (ap > 1 && bp === 1) return 1;
  if (ap === 1 && bp > 1) return 0;
  return (ap - 1) / (ap + bp - 2);
});

const postMean = computed(() => (a0.value + heads.value) / (a0.value + b0.value + totalFlips.value));

// Exact log-Gamma for integer & positive real arguments (Lanczos)
function logGamma(z: number): number {
  const g = 7;
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = c[0];
  for (let i = 1; i < g + 2; i++) x += c[i] / (z + i);
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

function betaPdf(theta: number, a: number, b: number): number {
  if (a === 1 && b === 1) return 1;
  if (theta <= 0) return a === 1 ? b : 0;
  if (theta >= 1) return b === 1 ? a : 0;
  const logNorm = logGamma(a + b) - logGamma(a) - logGamma(b);
  return Math.exp(logNorm + (a - 1) * Math.log(theta) + (b - 1) * Math.log(1 - theta));
}

const BETA_STEPS = 100;
const betaPriorVals = computed(() =>
  Array.from({ length: BETA_STEPS + 1 }, (_, i) => betaPdf(i / BETA_STEPS, a0.value, b0.value))
);
const betaPostVals = computed(() =>
  Array.from({ length: BETA_STEPS + 1 }, (_, i) => betaPdf(i / BETA_STEPS, a0.value + heads.value, b0.value + tails.value))
);
const betaYMax = computed(() => {
  const maxPrior = Math.max(...betaPriorVals.value);
  const maxPost = Math.max(...betaPostVals.value);
  const raw = Math.max(2.0, maxPrior, maxPost);
  return Math.ceil(raw * 1.12 * 2) / 2; // nice 0.5 step ceiling so flat Beta(1,1)=1 sits calmly at y=1
});
const betaYTicks = computed(() => {
  const ym = betaYMax.value;
  return [0, ym / 2, ym].map((val) => ({
    val,
    y: by(val),
    label: val.toFixed(1),
  }));
});

function bx(t: number) {
  return 42 + t * 338;
}
function by(density: number) {
  const clamped = Math.max(0, Math.min(betaYMax.value, density));
  return 204 - (clamped / betaYMax.value) * 172;
}
function toPolyline(vals: number[]) {
  return vals.map((v, i) => `${bx(i / BETA_STEPS).toFixed(1)},${by(v).toFixed(1)}`).join(" ");
}
function toArea(vals: number[]) {
  const pts = vals.map((v, i) => `${bx(i / BETA_STEPS).toFixed(1)},${by(v).toFixed(1)}`).join(" L");
  return `M42,204 L${pts} L380,204 Z`;
}

const betaPriorPts = computed(() => toPolyline(betaPriorVals.value));
const betaPriorArea = computed(() => toArea(betaPriorVals.value));
const betaPostPts = computed(() => toPolyline(betaPostVals.value));
const betaPostArea = computed(() => toArea(betaPostVals.value));

// Likelihood L(theta) = theta^H (1-theta)^T is NOT a density over theta;
// scale its peak to 88% of the posterior peak so students can compare its center & width directly!
const betaLikPts = computed(() => {
  const h = heads.value;
  const t = tails.value;
  if (h + t === 0) return "";
  const postPeak = Math.max(...betaPostVals.value, 1.0);
  const logVals = Array.from({ length: BETA_STEPS + 1 }, (_, i) => {
    const th = i / BETA_STEPS;
    if (th <= 0) return h === 0 ? 0 : -Infinity;
    if (th >= 1) return t === 0 ? 0 : -Infinity;
    return h * Math.log(th) + t * Math.log(1 - th);
  });
  const maxLog = Math.max(...logVals);
  const scaled = logVals.map((lv) => (lv === -Infinity ? 0 : Math.exp(lv - maxLog) * postPeak * 0.88));
  return toPolyline(scaled);
});

// Smart stacked tags so MLE, MAP, and Mean labels never overlap on the plot
const betaMarkerTags = computed(() => {
  const raw: { id: string; x: number; label: string; color: string; bg: string }[] = [];
  if (mleTheta.value !== null) {
    raw.push({ id: "mle", x: Math.max(62, Math.min(360, bx(mleTheta.value))), label: "MLE", color: "#b91c1c", bg: "#fee2e2" });
  }
  if (mapTheta.value !== null) {
    raw.push({ id: "map", x: Math.max(62, Math.min(360, bx(mapTheta.value))), label: "MAP", color: "#1d4e89", bg: "#dbeafe" });
  }
  raw.push({ id: "mean", x: Math.max(62, Math.min(360, bx(postMean.value))), label: "Mean", color: "#047857", bg: "#d1fae5" });
  const placed: (typeof raw[number] & { y: number })[] = [];
  const rows = [14, 28, 42];
  for (const item of raw) {
    let rowIdx = 0;
    while (rowIdx < rows.length - 1 && placed.some((p) => p.y === rows[rowIdx] && Math.abs(p.x - item.x) < 42)) {
      rowIdx++;
    }
    placed.push({ ...item, y: rows[rowIdx] });
  }
  return placed;
});

function onBetaHover(ev: MouseEvent) {
  const svgEl = ev.currentTarget as SVGSVGElement;
  const rect = svgEl.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((ev.clientX - rect.left) / rect.width) * 400;
  const t = (svgX - 42) / 338;
  hoverTheta.value = t >= 0 && t <= 1 ? Math.round(t * 100) / 100 : null;
}

const betaTakeaway = computed(() => {
  if (totalFlips.value === 0) {
    return "No flips yet! Posterior equals your Prior. Click +1 Head or +1 Tail to watch Bayes' rule update your belief live.";
  }
  if (a0.value === 1 && b0.value === 1) {
    return "Flat prior Beta(1, 1) adds 0 imaginary flips → MAP equals MLE exactly, while Predictive (Mean) still adds +1/+2 Laplace smoothing so 3 Heads in a row never predicts 100%.";
  }
  if (heads.value > 0 && tails.value === 0) {
    if (b0.value > 1) {
      return `After ${heads.value} straight Heads, MLE naively bets 100% (1.000). Your Prior Beta(${a0.value}, ${b0.value}) rescues MAP (${mapTheta.value!.toFixed(3)}) and Predictive (${postMean.value.toFixed(3)}) from zero-probability overfitting!`;
    }
    return `After ${heads.value} straight Heads with b = 1 (0 imaginary tails), both MLE and MAP hit 1.000—only Full Bayesian Predictive (${postMean.value.toFixed(3)}) stays safely below 100%!`;
  }
  if (totalFlips.value >= 30 && totalFlips.value >= 2 * (a0.value + b0.value - 2)) {
    return `With N = ${totalFlips.value} flips (much larger than the prior's ${a0.value + b0.value - 2} imaginary flips), the Posterior grows tall and narrow—MLE, MAP, and Predictive converge closely!`;
  }
  return `Prior Beta(${a0.value}, ${b0.value}) acts like ${a0.value - 1} imaginary heads + ${b0.value - 1} imaginary tails, smoothly pulling MAP between the prior peak and MLE (${mleTheta.value!.toFixed(2)}).`;
});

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
  align-items: start;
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
.hover-readout {
  margin-top: 0.35rem;
  text-align: center;
  font-size: 0.75rem;
  color: var(--ink-muted);
  min-height: 1.2rem;
}
.flip-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}
.flip-lbl {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-muted);
}
.flip-btn {
  padding: 0.28rem 0.65rem;
  border-radius: 7px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-primary);
  cursor: pointer;
  transition: transform 110ms ease, background-color 140ms ease;
}
.flip-btn:active {
  transform: scale(0.96);
}
.flip-btn.head {
  border-color: rgba(48, 112, 179, 0.4);
  background: var(--tum-blue-soft);
  color: var(--tum-blue-dark);
}
.flip-btn.tail {
  border-color: rgba(234, 88, 12, 0.35);
  background: rgba(234, 88, 12, 0.08);
  color: #c2410c;
}
.flip-btn.reset {
  margin-left: auto;
  color: var(--ink-muted);
}
.ctrl-hint {
  font-weight: 400;
  color: var(--ink-muted);
  font-size: 0.76rem;
}
.live-eq-box {
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 0.55rem 0.75rem;
  font-size: 0.77rem;
  line-height: 1.65;
  color: var(--ink-secondary);
}
</style>
