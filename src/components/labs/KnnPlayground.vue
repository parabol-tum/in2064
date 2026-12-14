<template>
  <div class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 1.1</span>
        <h3 class="lab-title">k-NN Decision Boundary, Norm Geometry &amp; Feature Scaling</h3>
      </div>
      <div class="preset-row">
        <button
          v-for="p in presets"
          :key="p.id"
          type="button"
          class="preset-chip"
          :class="{ active: activePreset === p.id }"
          @click="loadPreset(p.id)"
        >
          {{ p.label }}
        </button>
      </div>
    </div>

    <div class="lab-body">
      <div class="knn-grid">
        <!-- Canvas + SVG Interactive Stage -->
        <div class="stage-col">
          <div
            ref="stageRef"
            class="plot-wrap"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointerleave="onPointerUp"
            @click="onPlotClick"
          >
            <canvas ref="canvasRef" :width="SIZE" :height="SIZE" class="boundary-canvas"></canvas>
            <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="overlay-svg">
              <!-- Grid lines -->
              <g class="grid-lines">
                <line v-for="t in gridTicks" :key="'vx'+t" :x1="toPxX(t)" y1="0" :x2="toPxX(t)" :y2="SIZE" />
                <line v-for="t in gridTicks" :key="'hy'+t" x1="0" :y1="toPxY(t)" :x2="SIZE" :y2="toPxY(t)" />
              </g>

              <!-- Lp Neighborhood Ball around query point -->
              <path
                v-if="ballPath"
                :d="ballPath"
                class="nn-ball"
                :class="`cls-${probeResult.predicted}`"
              />

              <!-- Rays to k nearest neighbors -->
              <line
                v-for="(n, idx) in probeResult.neighbors"
                :key="'ray-'+idx"
                :x1="toPxX(probe.x)"
                :y1="toPxY(probe.y)"
                :x2="toPxX(n.pt.x)"
                :y2="toPxY(n.pt.y)"
                class="nn-ray"
                :class="{ enlarged: idx >= k }"
              />

              <!-- Training points -->
              <g v-for="(pt, idx) in points" :key="idx">
                <circle
                  v-if="pt.cls === 0"
                  :cx="toPxX(pt.x)"
                  :cy="toPxY(pt.y)"
                  :r="isNeighbor(idx) ? 8.5 : 6.5"
                  class="pt-dot pt-0"
                  :class="{ active: isNeighbor(idx) }"
                />
                <rect
                  v-else-if="pt.cls === 1"
                  :x="toPxX(pt.x) - (isNeighbor(idx) ? 7.5 : 5.8)"
                  :y="toPxY(pt.y) - (isNeighbor(idx) ? 7.5 : 5.8)"
                  :width="isNeighbor(idx) ? 15 : 11.6"
                  :height="isNeighbor(idx) ? 15 : 11.6"
                  rx="2.5"
                  class="pt-dot pt-1"
                  :class="{ active: isNeighbor(idx) }"
                />
                <polygon
                  v-else
                  :points="triPoints(toPxX(pt.x), toPxY(pt.y), isNeighbor(idx) ? 9.5 : 7.5)"
                  class="pt-dot pt-2"
                  :class="{ active: isNeighbor(idx) }"
                />
                <text
                  v-if="pt.label"
                  :x="toPxX(pt.x) + 9"
                  :y="toPxY(pt.y) - 7"
                  class="pt-label"
                >
                  {{ pt.label }}
                </text>
              </g>

              <!-- Draggable query probe -->
              <g
                class="probe-handle"
                :transform="`translate(${toPxX(probe.x)}, ${toPxY(probe.y)})`"
                @pointerdown.stop="draggingProbe = true"
              >
                <circle r="13" class="probe-halo" />
                <circle r="7.5" :class="`probe-core cls-${probeResult.predicted}`" />
                <text y="3.5" text-anchor="middle" class="probe-star">★</text>
              </g>
            </svg>

            <div class="axis-tag axis-x">
              {{ scaleDistorted ? "x₁ (unscaled ×10)" : "x₁" }}
            </div>
            <div class="axis-tag axis-y">x₂</div>
          </div>

          <div class="plot-caption">
            <span><strong>Drag ★</strong> to inspect the exact {{ metricLabel }} neighborhood ball.</span>
            <span><strong>Click plot</strong> to add a new {{ addClass === 0 ? "Class 0" : addClass === 1 ? "Class 1" : "Class 2 (Adversary)" }} point.</span>
          </div>
        </div>

        <!-- Controls & Live Readout Panel -->
        <div class="ctrl-col">
          <div class="ctrl-block">
            <div class="ctrl-label-row">
              <label for="knn-k">Neighbors <code>k = {{ k }}</code></label>
              <span class="hint-small">{{ k === 1 ? "Voronoi (high variance)" : k >= 9 ? "Smooth (higher bias)" : "Balanced" }}</span>
            </div>
            <input id="knn-k" v-model.number="k" type="range" min="1" max="11" step="1" class="slider" />
          </div>

          <div class="ctrl-block">
            <div class="ctrl-label-row"><span>Distance Metric</span></div>
            <div class="seg-group">
              <button type="button" class="seg-btn" :class="{ active: metric === 'l1' }" @click="metric = 'l1'">L₁ Manhattan</button>
              <button type="button" class="seg-btn" :class="{ active: metric === 'l2' }" @click="metric = 'l2'">L₂ Euclidean</button>
              <button type="button" class="seg-btn" :class="{ active: metric === 'linf' }" @click="metric = 'linf'">L∞ Max</button>
            </div>
          </div>

          <div class="ctrl-block">
            <div class="ctrl-label-row"><span>Voting Weight &amp; Feature Scale</span></div>
            <div class="toggle-pair">
              <div class="seg-group">
                <button type="button" class="seg-btn" :class="{ active: !weighted }" @click="weighted = false">Uniform (1)</button>
                <button type="button" class="seg-btn" :class="{ active: weighted }" @click="weighted = true">Inverse (1/d)</button>
              </div>
              <button
                type="button"
                class="scale-pill"
                :class="{ danger: scaleDistorted }"
                @click="scaleDistorted = !scaleDistorted"
              >
                {{ scaleDistorted ? "⚠ x₁ ×10 Unscaled" : "✓ Standardized 1:1" }}
              </button>
            </div>
          </div>

          <div class="ctrl-block">
            <div class="ctrl-label-row"><span>Click-to-Add Class</span></div>
            <div class="add-row">
              <div class="seg-group">
                <button type="button" class="seg-btn" :class="{ active: addClass === 0 }" @click="addClass = 0">● Class 0</button>
                <button type="button" class="seg-btn" :class="{ active: addClass === 1 }" @click="addClass = 1">■ Class 1</button>
                <button type="button" class="seg-btn" :class="{ active: addClass === 2 }" @click="addClass = 2">▲ Class 2</button>
              </div>
              <button type="button" class="reset-btn" @click="loadPreset(activePreset)">Reset</button>
            </div>
          </div>

          <!-- Live Vote Readout Card -->
          <div class="readout-card">
            <div class="readout-top">
              <div>
                <div class="readout-eyebrow">Query ★ ({{ probe.x.toFixed(2) }}, {{ probe.y.toFixed(2) }})</div>
                <div class="readout-pred">
                  Prediction:
                  <span class="pred-badge" :class="`cls-${probeResult.predicted}`">
                    Class {{ probeResult.predicted }}
                  </span>
                </div>
              </div>
              <div class="radius-box">
                <span>Ball radius r</span>
                <code>{{ probeResult.radius.toFixed(2) }}</code>
              </div>
            </div>

            <div v-if="probeResult.neighbors.length > k" class="tie-note">
              Locally enlarged neighborhood: {{ probeResult.neighbors.length }} points included due to exact distance tie at k={{ k }}.
            </div>

            <div class="vote-bars">
              <div v-for="v in voteSummary" :key="v.cls" class="vote-row">
                <span class="vote-name">Class {{ v.cls }}</span>
                <div class="vote-track">
                  <div class="vote-fill" :class="`cls-${v.cls}`" :style="{ width: v.pct + '%' }"></div>
                </div>
                <code class="vote-num">{{ weighted ? v.score.toFixed(2) : v.score }}</code>
              </div>
            </div>

            <p class="preset-insight">{{ currentInsight }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";

interface Point {
  x: number;
  y: number;
  cls: 0 | 1 | 2;
  label?: string;
}

const SIZE = 360;
const DOMAIN_MAX = 7;
const gridTicks = [1, 2, 3, 4, 5, 6];

const stageRef = ref<HTMLElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

const k = ref(3);
const metric = ref<"l1" | "l2" | "linf">("l2");
const weighted = ref(false);
const scaleDistorted = ref(false);
const addClass = ref<0 | 1 | 2>(0);
const activePreset = ref("clusters");
const draggingProbe = ref(false);

const probe = ref({ x: 3.5, y: 3.4 });
const points = ref<Point[]>([]);

const presets = [
  { id: "clusters", label: "2D Clusters" },
  { id: "ex02", label: "Ex 02: L₁ vs L₂ Flip" },
  { id: "retake26", label: "Retake 2026: Ties & 1/d" },
  { id: "adversary", label: "Adversarial Trap" },
];

const presetData: Record<string, { pts: Point[]; probe: { x: number; y: number }; k: number; metric: "l1" | "l2" | "linf"; weighted: boolean; insight: string }> = {
  clusters: {
    pts: [
      { x: 1.4, y: 1.8, cls: 0 }, { x: 2.0, y: 1.2, cls: 0 }, { x: 2.3, y: 2.6, cls: 0 },
      { x: 1.2, y: 3.2, cls: 0 }, { x: 2.8, y: 1.9, cls: 0 }, { x: 3.2, y: 2.7, cls: 0 },
      { x: 4.5, y: 2.2, cls: 0 }, // noisy outlier
      { x: 4.6, y: 5.2, cls: 1 }, { x: 5.4, y: 4.4, cls: 1 }, { x: 5.9, y: 5.5, cls: 1 },
      { x: 4.1, y: 4.5, cls: 1 }, { x: 5.1, y: 3.6, cls: 1 }, { x: 3.7, y: 5.4, cls: 1 },
      { x: 2.4, y: 4.7, cls: 1 },
    ],
    probe: { x: 3.6, y: 3.3 },
    k: 3,
    metric: "l2",
    weighted: false,
    insight:
      "Notice the blue outlier at (4.5, 2.2): with k = 1 it carves an isolated island (overfitting). Increase k to 5–7 to smooth it out, or toggle 'x₁ ×10 Unscaled' to watch vertical stripes ruin the boundary.",
  },
  ex02: {
    pts: [
      { x: 1.0, y: 1.0, cls: 0, label: "A" },
      { x: 2.0, y: 0.5, cls: 0, label: "B" },
      { x: 1.0, y: 2.5, cls: 0, label: "C" },
      { x: 5.5, y: 3.5, cls: 1, label: "E" },
      { x: 5.5, y: 2.5, cls: 1, label: "F" },
    ],
    probe: { x: 3.0, y: 3.5 },
    k: 1,
    metric: "l1",
    weighted: false,
    insight:
      "TUM Exercise 02 Problem 1 (LOOCV on point D = (3.0, 3.5)): Switch between L₁ and L₂! Under L₁, d₁(D,E) = 2.5 < d₁(D,C) = 3.0 → Class 1. Under L₂, d₂(D,C) = 2.24 < d₂(D,E) = 2.50 → flips to Class 0!",
  },
  retake26: {
    pts: [
      { x: 4.0, y: 3.0, cls: 0, label: "p₁" },
      { x: 3.0, y: 4.0, cls: 0, label: "p₂" },
      { x: 5.0, y: 5.0, cls: 1, label: "q₁" },
      { x: 5.0, y: 3.0, cls: 1, label: "q₂" },
      { x: 3.0, y: 5.0, cls: 1, label: "q₃" },
      { x: 2.0, y: 2.0, cls: 0 },
      { x: 6.0, y: 5.5, cls: 1 },
    ],
    probe: { x: 4.0, y: 4.0 },
    k: 3,
    metric: "linf",
    weighted: false,
    insight:
      "Inspired by Retake 2026 P1 at ★(4,4): Under L∞ all 5 neighbors p₁,p₂,q₁,q₂,q₃ sit at distance 1 (square ball!). Unweighted 3-NN enlarges to 5 points → Class 1 (3 vs 2). Switch to L₁: q₁,q₂,q₃ move to d₁ = 2 while p₁,p₂ stay at d₁ = 1 → Class 0!",
  },
  adversary: {
    pts: [
      { x: 2.8, y: 3.2, cls: 0 }, { x: 3.0, y: 4.2, cls: 0 }, { x: 4.2, y: 3.1, cls: 0 },
      { x: 4.4, y: 4.3, cls: 0 }, { x: 3.6, y: 4.6, cls: 0 },
      { x: 3.56, y: 3.55, cls: 2, label: "Adv" },
    ],
    probe: { x: 3.5, y: 3.5 },
    k: 5,
    metric: "l1",
    weighted: true,
    insight:
      "Retake 2026 P1(c) Adversarial Attack: Even with k = 5 surrounded by five Class 0 points, ONE Class 2 point placed arbitrarily close to ★(3.5, 3.5) gets weight 1/d → ∞ and hijacks weighted k-NN! Switch to Uniform (1) to see unweighted k-NN resist it.",
  },
};

function loadPreset(id: string) {
  activePreset.value = id;
  const p = presetData[id];
  points.value = p.pts.map((pt) => ({ ...pt }));
  probe.value = { ...p.probe };
  k.value = p.k;
  metric.value = p.metric;
  weighted.value = p.weighted;
  scaleDistorted.value = false;
}

const currentInsight = computed(() => presetData[activePreset.value]?.insight ?? "");

const metricLabel = computed(() =>
  metric.value === "l1" ? "L₁ diamond" : metric.value === "l2" ? "L₂ circle" : "L∞ square"
);

function toPxX(x: number) {
  return (x / DOMAIN_MAX) * SIZE;
}
function toPxY(y: number) {
  return SIZE - (y / DOMAIN_MAX) * SIZE;
}
function fromPx(px: number, py: number) {
  return {
    x: Math.max(0.1, Math.min(DOMAIN_MAX - 0.1, (px / SIZE) * DOMAIN_MAX)),
    y: Math.max(0.1, Math.min(DOMAIN_MAX - 0.1, ((SIZE - py) / SIZE) * DOMAIN_MAX)),
  };
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  const dx = Math.abs(ax - bx) * (scaleDistorted.value ? 10 : 1);
  const dy = Math.abs(ay - by);
  if (metric.value === "l1") return dx + dy;
  if (metric.value === "linf") return Math.max(dx, dy);
  return Math.hypot(dx, dy);
}

function classify(qx: number, qy: number) {
  const sorted = points.value
    .map((pt, idx) => ({ pt, idx, d: dist(qx, qy, pt.x, pt.y) }))
    .sort((a, b) => a.d - b.d);

  const effK = Math.min(k.value, sorted.length);
  if (effK === 0) return { predicted: 0 as 0 | 1 | 2, radius: 0, neighbors: [], scores: [0, 0, 0] };

  const kthDist = sorted[effK - 1].d;
  // Locally enlarged neighborhood for exact ties (within 1e-6)
  const neighbors = sorted.filter((item, idx) => idx < effK || Math.abs(item.d - kthDist) < 1e-4);

  const scores = [0, 0, 0];
  for (const n of neighbors) {
    const w = weighted.value ? 1 / Math.max(n.d, 0.02) : 1;
    scores[n.pt.cls] += w;
  }

  let best: 0 | 1 | 2 = 0;
  if (scores[1] > scores[best]) best = 1;
  if (scores[2] > scores[best]) best = 2;

  return { predicted: best, radius: kthDist, neighbors, scores };
}

const probeResult = computed(() => classify(probe.value.x, probe.value.y));

const neighborIndices = computed(() => new Set(probeResult.value.neighbors.map((n) => n.idx)));
function isNeighbor(idx: number) {
  return neighborIndices.value.has(idx);
}

const voteSummary = computed(() => {
  const s = probeResult.value.scores;
  const total = s[0] + s[1] + s[2] || 1;
  const activeClasses: (0 | 1 | 2)[] = points.value.some((p) => p.cls === 2) ? [0, 1, 2] : [0, 1];
  return activeClasses.map((cls) => ({
    cls,
    score: s[cls],
    pct: Math.round((s[cls] / total) * 100),
  }));
});

const ballPath = computed(() => {
  const r = probeResult.value.radius;
  if (r <= 0) return "";
  const sx = scaleDistorted.value ? 10 : 1;
  const rx = (r / sx / DOMAIN_MAX) * SIZE;
  const ry = (r / DOMAIN_MAX) * SIZE;
  const cx = toPxX(probe.value.x);
  const cy = toPxY(probe.value.y);

  if (metric.value === "l1") {
    return `M ${cx} ${cy - ry} L ${cx + rx} ${cy} L ${cx} ${cy + ry} L ${cx - rx} ${cy} Z`;
  }
  if (metric.value === "linf") {
    return `M ${cx - rx} ${cy - ry} L ${cx + rx} ${cy - ry} L ${cx + rx} ${cy + ry} L ${cx - rx} ${cy + ry} Z`;
  }
  // L2 ellipse (circle when unscaled, squashed horizontally when x1 scaled ×10)
  return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
});

function triPoints(cx: number, cy: number, r: number) {
  return `${cx},${cy - r} ${cx + r * 0.9},${cy + r * 0.75} ${cx - r * 0.9},${cy + r * 0.75}`;
}

function drawBoundary() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const STEP = 4; // 90x90 grid = crisp & instant (<2ms)
  const fills: Record<number, string> = {
    0: "rgba(37, 99, 235, 0.14)",
    1: "rgba(225, 29, 72, 0.14)",
    2: "rgba(5, 150, 105, 0.16)",
  };
  ctx.clearRect(0, 0, SIZE, SIZE);
  for (let py = 0; py < SIZE; py += STEP) {
    const wy = ((SIZE - (py + STEP / 2)) / SIZE) * DOMAIN_MAX;
    for (let px = 0; px < SIZE; px += STEP) {
      const wx = ((px + STEP / 2) / SIZE) * DOMAIN_MAX;
      const res = classify(wx, wy);
      ctx.fillStyle = fills[res.predicted];
      ctx.fillRect(px, py, STEP, STEP);
    }
  }
}

function getLocalCoords(e: MouseEvent | PointerEvent) {
  const el = stageRef.value;
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  const px = ((e.clientX - rect.left) / rect.width) * SIZE;
  const py = ((e.clientY - rect.top) / rect.height) * SIZE;
  return fromPx(px, py);
}

function onPointerMove(e: PointerEvent) {
  if (!draggingProbe.value) return;
  const pos = getLocalCoords(e);
  if (pos) probe.value = pos;
}

function onPointerUp() {
  draggingProbe.value = false;
}

function onPlotClick(e: MouseEvent) {
  if (draggingProbe.value) return;
  const pos = getLocalCoords(e);
  if (!pos) return;
  // Avoid adding directly on top of probe handle
  if (Math.hypot(pos.x - probe.value.x, pos.y - probe.value.y) < 0.35) return;
  points.value.push({ x: Number(pos.x.toFixed(2)), y: Number(pos.y.toFixed(2)), cls: addClass.value });
}

onMounted(() => {
  loadPreset("clusters");
  drawBoundary();
});

watch([points, k, metric, weighted, scaleDistorted], drawBoundary, { deep: true });
</script>

<style scoped>
.preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.preset-chip {
  padding: 0.28rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--ink-secondary);
  transition:
    background-color 150ms var(--ease-out),
    border-color 150ms var(--ease-out),
    color 150ms var(--ease-out),
    transform 120ms var(--ease-out);
}
.preset-chip:active {
  transform: scale(0.96);
}
.preset-chip.active {
  background: var(--tum-blue);
  border-color: var(--tum-blue);
  color: #ffffff;
}

.knn-grid {
  display: grid;
  grid-template-columns: minmax(280px, 370px) minmax(0, 1fr);
  gap: 1.35rem;
  align-items: start;
}

@media (max-width: 820px) {
  .knn-grid {
    grid-template-columns: 1fr;
  }
}

.plot-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
  cursor: crosshair;
  user-select: none;
  touch-action: none;
}

.boundary-canvas,
.overlay-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.grid-lines line {
  stroke: rgba(15, 23, 42, 0.08);
  stroke-width: 1;
}

.nn-ball {
  fill: rgba(48, 112, 179, 0.08);
  stroke: var(--tum-blue);
  stroke-width: 1.8;
  stroke-dasharray: 5 3;
}
.nn-ball.cls-0 {
  stroke: var(--class-0);
  fill: rgba(37, 99, 235, 0.09);
}
.nn-ball.cls-1 {
  stroke: var(--class-1);
  fill: rgba(225, 29, 72, 0.09);
}
.nn-ball.cls-2 {
  stroke: var(--class-2);
  fill: rgba(5, 150, 105, 0.1);
}

.nn-ray {
  stroke: rgba(15, 23, 42, 0.45);
  stroke-width: 1.4;
  stroke-dasharray: 3 3;
}
.nn-ray.enlarged {
  stroke: #d97706;
  stroke-width: 1.8;
}

.pt-dot {
  stroke: #ffffff;
  stroke-width: 2;
  transition: transform 140ms var(--ease-out);
}
.pt-0 {
  fill: var(--class-0);
}
.pt-1 {
  fill: var(--class-1);
}
.pt-2 {
  fill: var(--class-2);
}
.pt-dot.active {
  stroke: #0f172a;
  stroke-width: 2.2;
}

.pt-label {
  font-size: 11px;
  font-weight: 700;
  fill: var(--ink-primary);
  pointer-events: none;
}

.probe-handle {
  cursor: grab;
}
.probe-handle:active {
  cursor: grabbing;
}
.probe-halo {
  fill: rgba(15, 23, 42, 0.14);
}
.probe-core {
  stroke: #ffffff;
  stroke-width: 2;
}
.probe-core.cls-0 {
  fill: var(--class-0);
}
.probe-core.cls-1 {
  fill: var(--class-1);
}
.probe-core.cls-2 {
  fill: var(--class-2);
}
.probe-star {
  fill: #ffffff;
  font-size: 10px;
  font-weight: 700;
  pointer-events: none;
}

.axis-tag {
  position: absolute;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--ink-secondary);
  background: rgba(255, 255, 255, 0.85);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  pointer-events: none;
}
.axis-x {
  right: 8px;
  bottom: 6px;
}
.axis-y {
  left: 8px;
  top: 6px;
}

.plot-caption {
  margin-top: 0.55rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.ctrl-col {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.ctrl-block {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.ctrl-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink-secondary);
}

.hint-small {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--ink-muted);
}

.slider {
  width: 100%;
  accent-color: var(--tum-blue);
  cursor: pointer;
}

.toggle-pair,
.add-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.scale-pill {
  padding: 0.36rem 0.72rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--accent-emerald-soft);
  color: var(--accent-emerald);
  font-size: 0.78rem;
  font-weight: 600;
  transition: transform 130ms var(--ease-out), background-color 150ms var(--ease-out);
}
.scale-pill:active {
  transform: scale(0.96);
}
.scale-pill.danger {
  background: var(--accent-rose-soft);
  border-color: #fda4af;
  color: var(--accent-rose);
}

.reset-btn {
  padding: 0.34rem 0.7rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink-secondary);
}
.reset-btn:active {
  transform: scale(0.96);
}

.readout-card {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.9rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.readout-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.readout-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-muted);
}

.readout-pred {
  font-size: 0.92rem;
  font-weight: 700;
  margin-top: 0.15rem;
}

.pred-badge {
  display: inline-block;
  padding: 0.12rem 0.55rem;
  border-radius: 999px;
  color: #ffffff;
  font-size: 0.8rem;
  margin-left: 0.25rem;
}
.pred-badge.cls-0 {
  background: var(--class-0);
}
.pred-badge.cls-1 {
  background: var(--class-1);
}
.pred-badge.cls-2 {
  background: var(--class-2);
}

.radius-box {
  text-align: right;
  font-size: 0.74rem;
  color: var(--ink-muted);
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.tie-note {
  font-size: 0.78rem;
  background: var(--accent-amber-soft);
  color: var(--accent-amber);
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  font-weight: 500;
}

.vote-bars {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.vote-row {
  display: grid;
  grid-template-columns: 56px 1fr 48px;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.78rem;
}

.vote-name {
  font-weight: 600;
  color: var(--ink-secondary);
}

.vote-track {
  height: 8px;
  border-radius: 999px;
  background: var(--bg-muted);
  overflow: hidden;
}

.vote-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 180ms var(--ease-out);
}
.vote-fill.cls-0 {
  background: var(--class-0);
}
.vote-fill.cls-1 {
  background: var(--class-1);
}
.vote-fill.cls-2 {
  background: var(--class-2);
}

.vote-num {
  text-align: right;
  font-size: 0.74rem;
}

.preset-insight {
  margin: 0.15rem 0 0;
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--ink-secondary);
  border-top: 1px solid var(--border-subtle);
  padding-top: 0.55rem;
}
</style>
