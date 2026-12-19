<template>
  <div class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 1.2</span>
        <h3 class="lab-title">Lₚ Unit Ball Nesting &amp; Curse of Dimensionality</h3>
      </div>
      <div class="seg-group">
        <button type="button" class="seg-btn" :class="{ active: tab === 'norms' }" @click="tab = 'norms'">
          Unit Balls (B₁ ⊂ B₂ ⊂ B∞)
        </button>
        <button type="button" class="seg-btn" :class="{ active: tab === 'curse' }" @click="tab = 'curse'">
          Curse of Dimensionality
        </button>
      </div>
    </div>

    <div class="lab-body">
      <!-- TAB 1: Lp Unit Balls -->
      <div v-if="tab === 'norms'" class="norm-grid">
        <div class="svg-stage">
          <svg
            ref="svgRef"
            viewBox="-150 -150 300 300"
            class="ball-svg"
            @pointermove="onDrag"
            @pointerup="dragging = false"
            @pointerleave="dragging = false"
          >
            <!-- Axes -->
            <line x1="-140" y1="0" x2="140" y2="0" class="axis" />
            <line x1="0" y1="-140" x2="0" y2="140" class="axis" />
            <text x="132" y="-7" class="ax-lbl">x₁</text>
            <text x="8" y="-130" class="ax-lbl">x₂</text>

            <!-- Reference balls: L∞ square, L2 circle, L1 diamond -->
            <rect :x="-R" :y="-R" :width="2 * R" :height="2 * R" class="ref-linf" />
            <circle cx="0" cy="0" :r="R" class="ref-l2" />
            <polygon :points="`0,${-R} ${R},0 0,${R} ${-R},0`" class="ref-l1" />

            <!-- Active p ball -->
            <path :d="activeBallPath" class="active-ball" />

            <!-- Ex 02 P8 Counterexample Points -->
            <g v-if="showCounterexample">
              <line x1="0" y1="0" :x2="0" :y2="R" class="ce-ray" />
              <line x1="0" y1="0" :x2="0.5 * R" :y2="0.65 * R" class="ce-ray ce-ray-2" />
              <circle cx="0" :cy="R" r="6" class="ce-pt-1" />
              <text x="9" :y="R + 4" class="ce-lbl">x₁=(0, -1)</text>
              <circle :cx="0.5 * R" :cy="0.65 * R" r="6" class="ce-pt-2" />
              <text :x="0.5 * R + 9" :y="0.65 * R + 4" class="ce-lbl">x₂=(0.5, -0.65)</text>
            </g>

            <!-- Draggable test vector v -->
            <line x1="0" y1="0" :x2="vec.x * R" :y2="-vec.y * R" class="vec-line" />
            <circle
              :cx="vec.x * R"
              :cy="-vec.y * R"
              r="8"
              class="vec-dot"
              @pointerdown.stop="dragging = true"
            />
            <text :x="vec.x * R + 10" :y="-vec.y * R - 6" class="vec-lbl">
              v({{ vec.x.toFixed(2) }}, {{ vec.y.toFixed(2) }})
            </text>
          </svg>
        </div>

        <div class="norm-panel">
          <div class="ctrl-block">
            <div class="ctrl-label-row">
              <span>Active norm order: <code>p = {{ pVal >= 12 ? "∞" : pVal.toFixed(1) }}</code></span>
            </div>
            <input v-model.number="pVal" type="range" min="1" max="12" step="0.2" class="slider" />
            <div class="quick-p">
              <button type="button" class="q-btn" :class="{ active: Math.abs(pVal - 1) < 0.05 }" @click="pVal = 1">p = 1 (Diamond)</button>
              <button type="button" class="q-btn" :class="{ active: Math.abs(pVal - 2) < 0.05 }" @click="pVal = 2">p = 2 (Circle)</button>
              <button type="button" class="q-btn" :class="{ active: pVal >= 12 }" @click="pVal = 12">p = ∞ (Square)</button>
            </div>
          </div>

          <div class="ineq-card">
            <div class="ineq-title">Always-True Inequality for Draggable Vector v</div>
            <div class="ineq-row">
              <div class="ineq-item">
                <span class="tag-linf">L∞</span>
                <strong>{{ dInf.toFixed(3) }}</strong>
              </div>
              <span class="ineq-op">≤</span>
              <div class="ineq-item">
                <span class="tag-l2">L₂</span>
                <strong>{{ d2.toFixed(3) }}</strong>
              </div>
              <span class="ineq-op">≤</span>
              <div class="ineq-item">
                <span class="tag-l1">L₁</span>
                <strong>{{ d1.toFixed(3) }}</strong>
              </div>
            </div>
            <p class="ineq-note">
              Because <strong>d∞ ≤ d₂ ≤ d₁</strong>, the unit ball <code>{x : ‖x‖ ≤ 1}</code> grows outward as <em>p</em> increases:
              <strong>B₁ (diamond) ⊂ B₂ (circle) ⊂ B∞ (square)</strong>.
            </p>
          </div>

          <div class="ce-box">
            <label class="ce-toggle">
              <input v-model="showCounterexample" type="checkbox" />
              <span>Show Exercise 02 Problem 8 Counterexample</span>
            </label>
            <p v-if="showCounterexample" class="ce-desc">
              Point <code>x₂ = (0.5, -0.65)</code> lies <strong>inside</strong> the L₂ unit circle
              (<code>d₂ = 0.82 &lt; 1</code>) yet <strong>outside</strong> the L₁ diamond
              (<code>d₁ = 1.15 &gt; 1</code>), while <code>x₁ = (0, -1)</code> sits on both boundaries (<code>d₁ = d₂ = 1</code>).
              Hence <strong>nearest neighbors can reverse between L₁ and L₂</strong>!
            </p>
          </div>
        </div>
      </div>

      <!-- TAB 2: Curse of Dimensionality -->
      <div v-else class="curse-grid">
        <div class="curse-controls">
          <div class="ctrl-label-row">
            <span>Feature Space Dimension <code>D = {{ dim }}</code></span>
            <span>Target Local Fraction <code>10%</code> of unit hypercube</span>
          </div>
          <input v-model.number="dim" type="range" min="1" max="15" step="1" class="slider" />

          <div class="curse-metrics">
            <div class="metric-tile">
              <span class="m-lbl">Edge Length to Cover 10% Volume (0.1^(1/D))</span>
              <strong class="m-val">{{ (edgeFraction * 100).toFixed(1) }}% of every axis</strong>
              <div class="edge-bar">
                <div class="edge-fill" :style="{ width: edgeFraction * 100 + '%' }"></div>
              </div>
            </div>
            <div class="metric-tile">
              <span class="m-lbl">Lecture Slide 19: N=20 points in {1..10}^D</span>
              <strong class="m-val">{{ gridCoverageText }}</strong>
              <span class="m-sub">Distinct cells: 10^{{ dim }} = {{ Math.pow(10, dim).toLocaleString() }}</span>
            </div>
          </div>

          <div class="callout callout-amber" style="margin: 0.75rem 0 0">
            <div class="callout-title">Exam Takeaway</div>
            In <strong>D = 10</strong> dimensions, capturing just <strong>10%</strong> of the data requires stretching a hypercube across
            <strong>79.4%</strong> of every single feature range. Your "nearest" neighbors are no longer local—so kNN needs
            exponentially many samples <em>N ∝ c^D</em> unless data lies on a low-dimensional manifold.
          </div>
        </div>

        <div class="curse-chart">
          <svg viewBox="0 0 360 220" class="chart-svg">
            <line x1="42" y1="185" x2="345" y2="185" class="axis" />
            <line x1="42" y1="20" x2="42" y2="185" class="axis" />
            <text x="195" y="212" text-anchor="middle" class="ch-lbl">Dimension D</text>
            <text x="14" y="102" text-anchor="middle" transform="rotate(-90 14 102)" class="ch-lbl">Edge length r (%)</text>

            <!-- Curve of 0.1^(1/D) -->
            <polyline :points="cursePolyline" fill="none" stroke="var(--tum-blue)" stroke-width="2.6" />
            <!-- Active dim marker -->
            <circle
              :cx="dimToX(dim)"
              :cy="edgeToY(edgeFraction)"
              r="6"
              fill="var(--class-1)"
              stroke="#ffffff"
              stroke-width="2"
            />
            <text :x="dimToX(dim)" :y="edgeToY(edgeFraction) - 11" text-anchor="middle" class="ch-val">
              D={{ dim }}: {{ (edgeFraction * 100).toFixed(0) }}%
            </text>

            <!-- Y ticks -->
            <text x="36" y="188" text-anchor="end" class="ch-tick">0%</text>
            <text x="36" y="105" text-anchor="end" class="ch-tick">50%</text>
            <text x="36" y="24" text-anchor="end" class="ch-tick">100%</text>
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

const tab = ref<"norms" | "curse">("norms");
const R = 100;
const pVal = ref(2);
const vec = ref({ x: 0.72, y: 0.56 });
const dragging = ref(false);
const showCounterexample = ref(true);
const svgRef = ref<SVGSVGElement | null>(null);

const d1 = computed(() => Math.abs(vec.value.x) + Math.abs(vec.value.y));
const d2 = computed(() => Math.hypot(vec.value.x, vec.value.y));
const dInf = computed(() => Math.max(Math.abs(vec.value.x), Math.abs(vec.value.y)));

const activeBallPath = computed(() => {
  const p = pVal.value >= 12 ? 100 : pVal.value;
  const pts: string[] = [];
  const N = 160;
  for (let i = 0; i <= N; i++) {
    const theta = (i / N) * Math.PI * 2;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const denom = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), 1 / p);
    const x = (c / denom) * R;
    const y = (-s / denom) * R;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ") + " Z";
});

function onDrag(e: PointerEvent) {
  if (!dragging.value || !svgRef.value) return;
  const rect = svgRef.value.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * 300 - 150;
  const sy = ((e.clientY - rect.top) / rect.height) * 300 - 150;
  vec.value = {
    x: Math.max(-1.3, Math.min(1.3, sx / R)),
    y: Math.max(-1.3, Math.min(1.3, -sy / R)),
  };
}

// Curse of dimensionality state
const dim = ref(3);
const edgeFraction = computed(() => Math.pow(0.1, 1 / dim.value));
const gridCoverageText = computed(() => {
  const cells = Math.pow(10, dim.value);
  // Expected distinct cells covered by N=20 uniform samples with replacement: 1 - (1 - 1/cells)^20
  const frac = 1 - Math.pow(1 - 1 / cells, 20);
  if (dim.value === 1) return "~88–100% covered";
  const pct = frac * 100;
  return pct >= 0.1 ? `${pct.toFixed(1)}% of space` : `${pct.toExponential(1)}% of space`;
});

function dimToX(d: number) {
  return 42 + ((d - 1) / 14) * 295;
}
function edgeToY(frac: number) {
  return 185 - frac * 165;
}
const cursePolyline = computed(() => {
  const out: string[] = [];
  for (let d = 1; d <= 15; d++) {
    out.push(`${dimToX(d).toFixed(1)},${edgeToY(Math.pow(0.1, 1 / d)).toFixed(1)}`);
  }
  return out.join(" ");
});
</script>

<style scoped>
.norm-grid {
  display: grid;
  grid-template-columns: minmax(250px, 310px) minmax(0, 1fr);
  gap: 1.35rem;
  align-items: start;
}
@media (max-width: 780px) {
  .norm-grid {
    grid-template-columns: 1fr;
  }
}

.svg-stage {
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.5rem;
}

.ball-svg {
  width: 100%;
  height: auto;
  display: block;
  touch-action: none;
  user-select: none;
}

.axis {
  stroke: #cbd5e1;
  stroke-width: 1.2;
}
.ax-lbl {
  font-size: 11px;
  font-family: var(--font-mono);
  fill: var(--ink-muted);
}

.ref-linf {
  fill: none;
  stroke: #94a3b8;
  stroke-width: 1.2;
  stroke-dasharray: 4 3;
}
.ref-l2 {
  fill: none;
  stroke: #94a3b8;
  stroke-width: 1.2;
  stroke-dasharray: 3 3;
}
.ref-l1 {
  fill: none;
  stroke: #94a3b8;
  stroke-width: 1.2;
  stroke-dasharray: 2 3;
}

.active-ball {
  fill: rgba(48, 112, 179, 0.13);
  stroke: var(--tum-blue);
  stroke-width: 2.4;
}

.vec-line {
  stroke: var(--ink-primary);
  stroke-width: 2;
}
.vec-dot {
  fill: var(--tum-blue);
  stroke: #ffffff;
  stroke-width: 2.2;
  cursor: grab;
}
.vec-lbl {
  font-size: 10px;
  font-family: var(--font-mono);
  font-weight: 700;
  fill: var(--ink-primary);
  pointer-events: none;
}

.ce-ray {
  stroke: var(--class-0);
  stroke-width: 1.5;
  stroke-dasharray: 3 2;
}
.ce-ray-2 {
  stroke: var(--class-1);
}
.ce-pt-1 {
  fill: var(--class-0);
  stroke: #ffffff;
  stroke-width: 1.5;
}
.ce-pt-2 {
  fill: var(--class-1);
  stroke: #ffffff;
  stroke-width: 1.5;
}
.ce-lbl {
  font-size: 9.5px;
  font-weight: 700;
  fill: var(--ink-secondary);
}

.norm-panel {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.ctrl-block {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.ctrl-label-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--ink-secondary);
}

.slider {
  width: 100%;
  accent-color: var(--tum-blue);
  cursor: pointer;
}

.quick-p {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.q-btn {
  padding: 0.3rem 0.65rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition: transform 120ms var(--ease-out), background-color 150ms var(--ease-out);
}
.q-btn:active {
  transform: scale(0.96);
}
.q-btn.active {
  background: var(--tum-blue-soft);
  border-color: var(--tum-blue);
  color: var(--tum-blue-dark);
}

.ineq-card {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.85rem 1rem;
}

.ineq-title {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
  margin-bottom: 0.5rem;
}

.ineq-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}

.ineq-item {
  flex: 1;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 0.45rem 0.55rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  font-family: var(--font-mono);
  font-size: 0.88rem;
}

.tag-linf {
  font-size: 0.7rem;
  color: var(--accent-violet);
  font-weight: 700;
}
.tag-l2 {
  font-size: 0.7rem;
  color: var(--tum-blue);
  font-weight: 700;
}
.tag-l1 {
  font-size: 0.7rem;
  color: var(--class-1);
  font-weight: 700;
}

.ineq-op {
  font-weight: 700;
  color: var(--ink-muted);
}

.ineq-note {
  margin: 0.6rem 0 0;
  font-size: 0.8rem;
  color: var(--ink-secondary);
  line-height: 1.45;
}

.ce-box {
  border: 1px dashed var(--border-strong);
  border-radius: 10px;
  padding: 0.75rem 0.9rem;
  background: #ffffff;
}
.ce-toggle {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.ce-desc {
  margin: 0.45rem 0 0;
  font-size: 0.8rem;
  color: var(--ink-secondary);
  line-height: 1.5;
}

/* Curse Tab */
.curse-grid {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 1.25rem;
  align-items: start;
}
@media (max-width: 780px) {
  .curse-grid {
    grid-template-columns: 1fr;
  }
}

.curse-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-top: 0.75rem;
}
@media (max-width: 560px) {
  .curse-metrics {
    grid-template-columns: 1fr;
  }
}

.metric-tile {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.7rem 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.m-lbl {
  font-size: 0.73rem;
  color: var(--ink-muted);
  font-weight: 600;
}
.m-val {
  font-family: var(--font-mono);
  font-size: 0.95rem;
  color: var(--ink-primary);
}
.m-sub {
  font-size: 0.73rem;
  color: var(--ink-muted);
}
.edge-bar {
  height: 7px;
  border-radius: 999px;
  background: var(--bg-muted);
  overflow: hidden;
  margin-top: 0.2rem;
}
.edge-fill {
  height: 100%;
  background: var(--tum-blue);
  transition: width 180ms var(--ease-out);
}

.curse-chart {
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.5rem;
}
.chart-svg {
  width: 100%;
  height: auto;
  display: block;
}
.ch-lbl {
  font-size: 10.5px;
  fill: var(--ink-muted);
  font-weight: 600;
}
.ch-tick {
  font-size: 9.5px;
  fill: var(--ink-muted);
  font-family: var(--font-mono);
}
.ch-val {
  font-size: 10.5px;
  font-weight: 700;
  fill: var(--class-1);
  font-family: var(--font-mono);
}
</style>
