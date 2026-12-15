<template>
  <!-- ===================================================================== -->
  <!-- LAB 6.1: COMPUTATION GRAPH FORWARD & BACKWARD AUTOGRAD TRACER         -->
  <!-- ===================================================================== -->
  <div v-if="labId === 'backprop-graph-lab'" class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 6.1</span>
        <h3 class="lab-title">Residual Block Forward &amp; Backward Autograd Tracer (Retake 2026 P6)</h3>
      </div>
    </div>

    <div class="lab-body">
      <p class="lab-sub">
        Mirrors <strong>Retake 2026 Problem 6</strong>: <code>z = w·x</code>, residual skip <code>y = z + x</code>, loss <code>L = y²</code>. Adjust <code>w</code> and <code>x</code> to inspect forward values (blue) vs reverse-mode gradients (rose).
      </p>

      <div class="bp-controls">
        <label>Weight <code>w = {{ bpW.toFixed(1) }}</code> <input v-model.number="bpW" type="range" min="-3" max="3" step="0.5" class="slider" /></label>
        <label>Input <code>x = {{ bpX.toFixed(1) }}</code> <input v-model.number="bpX" type="range" min="-3" max="3" step="0.5" class="slider" /></label>
      </div>

      <div class="bp-graph">
        <div class="bp-node">
          <div class="bp-op">Input x</div>
          <div class="bp-fwd">x = {{ bpX.toFixed(1) }}</div>
          <div class="bp-bwd">∂L/∂x = {{ bpDx.toFixed(2) }}</div>
          <div class="bp-formula">∂L/∂y · (w + 1)</div>
        </div>
        <div class="bp-arrow">→</div>
        <div class="bp-node">
          <div class="bp-op">z = w · x</div>
          <div class="bp-fwd">z = {{ bpZ.toFixed(2) }}</div>
          <div class="bp-bwd">∂L/∂w = {{ bpDw.toFixed(2) }}</div>
          <div class="bp-formula">∂L/∂z · x</div>
        </div>
        <div class="bp-arrow">→</div>
        <div class="bp-node highlight">
          <div class="bp-op">Skip y = z + x</div>
          <div class="bp-fwd">y = {{ bpY.toFixed(2) }}</div>
          <div class="bp-bwd">∂L/∂y = {{ bpDy.toFixed(2) }}</div>
          <div class="bp-formula">splits to both z &amp; x!</div>
        </div>
        <div class="bp-arrow">→</div>
        <div class="bp-node">
          <div class="bp-op">Loss L = y²</div>
          <div class="bp-fwd">L = {{ bpL.toFixed(2) }}</div>
          <div class="bp-bwd">∂L/∂L = 1.00</div>
          <div class="bp-formula">2y upstream</div>
        </div>
      </div>
      <p class="lab-note">
        Notice the <strong>"+ 1" gradient highway</strong> in <code>∂L/∂x = ∂L/∂y · (w + 1)</code>: even if <code>w = 0</code>, the skip connection keeps gradient flowing cleanly into <code>x</code>!
      </p>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- LAB 7.1: SVM MAXIMUM MARGIN & SOFT-MARGIN C SLIDER                    -->
  <!-- ===================================================================== -->
  <div v-else-if="labId === 'svm-margin-lab'" class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 7.1</span>
        <h3 class="lab-title">Soft-Margin SVM: Margin Width 2/‖w‖, Support Vectors &amp; Slack ξᵢ</h3>
      </div>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg viewBox="0 0 340 240" class="viz-svg">
          <!-- Margin band -->
          <rect :x="170 - svmHalfW" y="10" :width="svmHalfW * 2" height="220" fill="rgba(48,112,179,0.09)" />
          <!-- Decision hyperplane w^T x + b = 0 -->
          <line x1="170" y1="10" x2="170" y2="230" stroke="#141413" stroke-width="2.2" />
          <!-- Margin hyperplanes ±1 -->
          <line :x1="170 - svmHalfW" y1="10" :x2="170 - svmHalfW" y2="230" stroke="#3070b3" stroke-width="1.5" stroke-dasharray="5 3" />
          <line :x1="170 + svmHalfW" y1="10" :x2="170 + svmHalfW" y2="230" stroke="#3070b3" stroke-width="1.5" stroke-dasharray="5 3" />

          <!-- Data points + SV halos + slack arrows -->
          <g v-for="(pt, i) in svmPoints" :key="i">
            <line
              v-if="pt.slack > 0.02"
              :x1="pt.px"
              :y1="pt.py"
              :x2="pt.cls === -1 ? 170 - svmHalfW : 170 + svmHalfW"
              :y2="pt.py"
              stroke="#d97706"
              stroke-width="1.8"
              stroke-dasharray="3 2"
            />
            <circle v-if="pt.isSV" :cx="pt.px" :cy="pt.py" r="10.5" fill="none" stroke="#141413" stroke-width="1.6" />
            <circle :cx="pt.px" :cy="pt.py" r="5.5" :fill="pt.cls === -1 ? '#2563eb' : '#dc2626'" stroke="#fff" stroke-width="1.6" />
          </g>
        </svg>
      </div>

      <div class="ctrl-stack">
        <div class="ctrl-row">
          <label>Soft-Margin Cost <code>C = {{ svmC.toFixed(1) }}</code> ({{ svmC < 1 ? 'wide margin, tolerant' : 'narrow margin, strict' }})</label>
          <input v-model.number="svmC" type="range" min="0.2" max="5" step="0.2" class="slider" />
        </div>
        <div class="metrics-strip">
          <div class="m-chip"><span>Margin 2/‖w‖</span><strong>{{ svmMarginWidth.toFixed(2) }}</strong></div>
          <div class="m-chip"><span>Support Vectors</span><strong>{{ svmSvCount }}</strong></div>
          <div class="m-chip"><span>Violations (ξᵢ&gt;0)</span><strong>{{ svmViolations }}</strong></div>
        </div>
        <p class="lab-note">
          Circled points are <strong>Support Vectors</strong> (<code>αᵢ &gt; 0</code>). By KKT complementary slackness: strictly outside margin → <code>αᵢ = 0, ξᵢ = 0</code>; on margin → <code>0 &lt; αᵢ &lt; C, ξᵢ = 0</code>; inside/violating margin → <code>αᵢ = C, ξᵢ &gt; 0</code>.
        </p>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- LAB 8.1: 2D PCA PROJECTION VARIANCE VS RECONSTRUCTION ERROR           -->
  <!-- ===================================================================== -->
  <div v-else-if="labId === 'pca-svd-lab'" class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 8.1</span>
        <h3 class="lab-title">2D PCA: Maximum Projected Variance ⇔ Minimum Reconstruction Error</h3>
      </div>
      <button type="button" class="btn" style="padding:0.32rem 0.75rem;font-size:0.78rem" @click="pcaDeg = 32">
        Snap to Optimal PC₁ (32°)
      </button>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg viewBox="-150 -115 300 230" class="viz-svg">
          <line x1="-140" y1="0" x2="140" y2="0" class="ax" />
          <line x1="0" y1="-105" x2="0" y2="105" class="ax" />
          <!-- Projection axis u -->
          <line :x1="-135 * pcaU.x" :y1="135 * pcaU.y" :x2="135 * pcaU.x" :y2="-135 * pcaU.y" stroke="#3070b3" stroke-width="2.2" />
          <!-- Orthogonal residuals (red) + points + projections -->
          <g v-for="(p, i) in pcaProj" :key="i">
            <line :x1="p.x" :y1="-p.y" :x2="p.px" :y2="-p.py" stroke="#dc2626" stroke-width="1.2" opacity="0.65" />
            <circle :cx="p.x" :cy="-p.y" r="4.2" fill="#141413" />
            <circle :cx="p.px" :cy="-p.py" r="3" fill="#3070b3" />
          </g>
        </svg>
      </div>

      <div class="ctrl-stack">
        <div class="ctrl-row">
          <label>Unit Vector Angle <code>θ = {{ pcaDeg }}°</code></label>
          <input v-model.number="pcaDeg" type="range" min="0" max="180" step="1" class="slider" />
        </div>
        <div class="metrics-strip">
          <div class="m-chip"><span>Projected Var</span><strong>{{ pcaStats.projVar.toFixed(0) }}</strong></div>
          <div class="m-chip"><span>Recon Error</span><strong>{{ pcaStats.reconErr.toFixed(0) }}</strong></div>
          <div class="m-chip"><span>Total Var (Const!)</span><strong>{{ pcaStats.totalVar.toFixed(0) }}</strong></div>
        </div>
        <p class="lab-note">
          Drag <code>θ</code> and watch <strong>Projected Variance + Reconstruction Error = Constant Total Variance Tr(Σ)</strong>! That exact Pythagorean identity proves why maximizing variance equals minimizing squared reconstruction error (Exam 2024 P8!).
        </p>
      </div>
    </div>
  </div>

  <!-- ===================================================================== -->
  <!-- LAB 9.1: GMM RESPONSIBILITIES -> K-MEANS HARD LIMIT AS SIGMA -> 0     -->
  <!-- ===================================================================== -->
  <div v-else class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 9.1</span>
        <h3 class="lab-title">GMM E-Step Responsibilities &amp; the σ → 0 K-Means Limit (Retake 2026 P9)</h3>
      </div>
    </div>

    <div class="lab-body lab-2col">
      <div class="svg-card">
        <svg viewBox="0 0 360 220" class="viz-svg">
          <line x1="30" y1="186" x2="335" y2="186" class="ax" />
          <!-- Component 1 (mu=-1.5) & Component 2 (mu=+1.5) -->
          <polyline :points="gmmCurve1" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="4 3" />
          <polyline :points="gmmCurve2" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3" />
          <!-- Responsibility gamma(z2 | x) -->
          <polyline :points="gmmRespCurve" fill="none" stroke="#141413" stroke-width="2.6" />
          <!-- Query x marker -->
          <line :x1="gx(gmmX)" y1="20" :x2="gx(gmmX)" y2="186" stroke="#3070b3" stroke-width="1.6" />
          <circle :cx="gx(gmmX)" :cy="186 - gmmGamma2 * 155" r="5.5" fill="#3070b3" stroke="#fff" stroke-width="1.6" />
          <text x="182" y="208" text-anchor="middle" font-size="10" fill="#64748b" font-family="monospace">
            μ₁ = -1.5 · μ₂ = +1.5 · Solid black = Responsibility γ(z₂ | x)
          </text>
        </svg>
      </div>

      <div class="ctrl-stack">
        <div class="ctrl-row">
          <label>Shared Std Dev <code>σ = {{ gmmSigma.toFixed(2) }}</code> (drag toward 0.10!)</label>
          <input v-model.number="gmmSigma" type="range" min="0.1" max="2.0" step="0.05" class="slider" />
        </div>
        <div class="ctrl-row">
          <label>Query Point <code>x = {{ gmmX.toFixed(2) }}</code></label>
          <input v-model.number="gmmX" type="range" min="-3" max="3" step="0.1" class="slider" />
        </div>
        <div class="metrics-strip">
          <div class="m-chip"><span>γ₁ (Cluster 1)</span><strong>{{ (1 - gmmGamma2).toFixed(3) }}</strong></div>
          <div class="m-chip"><span>γ₂ (Cluster 2)</span><strong>{{ gmmGamma2.toFixed(3) }}</strong></div>
        </div>
        <p class="lab-note">
          As <strong>σ → 0</strong>, the soft sigmoid responsibility curve <code>γ(z₂|x)</code> snaps into a razor-sharp <strong>0/1 step function</strong> at the midpoint <code>x = 0</code> — proving geometrically why GMM EM collapses to hard K-Means assignment (Retake 2026 P9a)!
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

defineProps<{
  labId: "backprop-graph-lab" | "svm-margin-lab" | "pca-svd-lab" | "gmm-em-lab";
}>();

// ---- Lab 6.1: Backprop ----
const bpW = ref(2.0);
const bpX = ref(1.5);
const bpZ = computed(() => bpW.value * bpX.value);
const bpY = computed(() => bpZ.value + bpX.value);
const bpL = computed(() => bpY.value * bpY.value);
const bpDy = computed(() => 2 * bpY.value);
const bpDw = computed(() => bpDy.value * bpX.value);
const bpDx = computed(() => bpDy.value * (bpW.value + 1));

// ---- Lab 7.1: Soft-Margin SVM ----
const svmC = ref(1.2);
const svmHalfW = computed(() => Math.max(18, Math.min(82, 74 / Math.sqrt(svmC.value))));
const svmMarginWidth = computed(() => (svmHalfW.value * 2) / 40);

const rawSvm = [
  { px: 55, py: 55, cls: -1 }, { px: 82, py: 120, cls: -1 }, { px: 68, py: 185, cls: -1 },
  { px: 118, py: 85, cls: -1 }, { px: 132, py: 160, cls: -1 }, { px: 154, py: 112, cls: -1 },
  { px: 192, py: 132, cls: 1 }, { px: 215, py: 75, cls: 1 }, { px: 228, py: 175, cls: 1 },
  { px: 268, py: 60, cls: 1 }, { px: 282, py: 135, cls: 1 }, { px: 260, py: 195, cls: 1 },
];
const svmPoints = computed(() =>
  rawSvm.map((pt) => {
    const signedDist = pt.cls === -1 ? 170 - pt.px : pt.px - 170;
    const slack = Math.max(0, (svmHalfW.value - signedDist) / svmHalfW.value);
    const isSV = signedDist <= svmHalfW.value + 4;
    return { ...pt, slack, isSV };
  })
);
const svmSvCount = computed(() => svmPoints.value.filter((p) => p.isSV).length);
const svmViolations = computed(() => svmPoints.value.filter((p) => p.slack > 0.02).length);

// ---- Lab 8.1: 2D PCA ----
const pcaDeg = ref(65);
const pcaData = [
  { x: -92, y: -56 }, { x: -70, y: -28 }, { x: -48, y: -44 }, { x: -34, y: -10 },
  { x: -16, y: -26 }, { x: 12, y: 18 }, { x: 30, y: 4 }, { x: 46, y: 38 },
  { x: 74, y: 32 }, { x: 98, y: 72 },
];
const pcaU = computed(() => {
  const rad = (pcaDeg.value * Math.PI) / 180;
  return { x: Math.cos(rad), y: Math.sin(rad) };
});
const pcaProj = computed(() =>
  pcaData.map((p) => {
    const t = p.x * pcaU.value.x + p.y * pcaU.value.y;
    return { x: p.x, y: p.y, px: t * pcaU.value.x, py: t * pcaU.value.y, t };
  })
);
const pcaStats = computed(() => {
  const n = pcaProj.value.length;
  const projVar = pcaProj.value.reduce((a, p) => a + p.t * p.t, 0) / n;
  const reconErr = pcaProj.value.reduce((a, p) => a + (p.x - p.px) ** 2 + (p.y - p.py) ** 2, 0) / n;
  return { projVar, reconErr, totalVar: projVar + reconErr };
});

// ---- Lab 9.1: GMM -> K-Means Limit ----
const gmmSigma = ref(0.8);
const gmmX = ref(0.4);
function gx(x: number) {
  return 30 + ((x + 3.5) / 7) * 305;
}
function gDensity(x: number, mu: number, s: number) {
  return Math.exp(-0.5 * ((x - mu) / s) ** 2);
}
function gamma2At(x: number, s: number) {
  // Exact log-odds for equal-weight Gaussians at mu1 = -1.5, mu2 = +1.5:
  // log(N(x; 1.5, s^2) / N(x; -1.5, s^2)) = 3*x / s^2 (avoids float underflow when s -> 0)
  const logit = Math.max(-40, Math.min(40, (3 * x) / (s * s)));
  return 1 / (1 + Math.exp(-logit));
}
const gmmGamma2 = computed(() => gamma2At(gmmX.value, gmmSigma.value));
const gmmCurve1 = computed(() =>
  Array.from({ length: 80 }, (_, i) => {
    const x = -3.5 + (i / 79) * 7;
    return `${gx(x).toFixed(1)},${(186 - gDensity(x, -1.5, gmmSigma.value) * 140).toFixed(1)}`;
  }).join(" ")
);
const gmmCurve2 = computed(() =>
  Array.from({ length: 80 }, (_, i) => {
    const x = -3.5 + (i / 79) * 7;
    return `${gx(x).toFixed(1)},${(186 - gDensity(x, 1.5, gmmSigma.value) * 140).toFixed(1)}`;
  }).join(" ")
);
const gmmRespCurve = computed(() =>
  Array.from({ length: 80 }, (_, i) => {
    const x = -3.5 + (i / 79) * 7;
    return `${gx(x).toFixed(1)},${(186 - gamma2At(x, gmmSigma.value) * 155).toFixed(1)}`;
  }).join(" ")
);
</script>

<style scoped>
.lab-2col {
  display: grid;
  grid-template-columns: minmax(250px, 1.15fr) minmax(0, 1fr);
  gap: 1.35rem;
  align-items: center;
}
@media (max-width: 780px) {
  .lab-2col {
    grid-template-columns: 1fr;
  }
}
.lab-sub {
  margin: 0 0 0.85rem;
  font-size: 0.86rem;
  color: var(--ink-secondary);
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
  margin: 0.75rem 0 0;
  font-size: 0.82rem;
  color: var(--ink-secondary);
  line-height: 1.55;
}

/* Backprop Graph */
.bp-controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
  font-size: 0.84rem;
}
@media (max-width: 560px) {
  .bp-controls {
    grid-template-columns: 1fr;
  }
}
.bp-graph {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  overflow-x: auto;
  padding: 0.5rem 0.2rem;
}
.bp-node {
  flex: 1;
  min-width: 138px;
  background: var(--bg-page);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.7rem 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.bp-node.highlight {
  border-color: var(--tum-blue);
  background: var(--tum-blue-soft);
}
.bp-op {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--ink-primary);
}
.bp-fwd {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--tum-blue-dark);
  font-weight: 600;
}
.bp-bwd {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--accent-rose);
  font-weight: 600;
}
.bp-formula {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--ink-muted);
}
.bp-arrow {
  font-weight: 700;
  color: var(--ink-muted);
}
</style>
