<template>
  <div class="lab-shell">
    <div class="lab-header">
      <div class="lab-title-group">
        <span class="lab-eyebrow">Interactive Lab 1.3</span>
        <h3 class="lab-title">Decision Tree Splitting, Impurity Geometry &amp; Depth Overfitting</h3>
      </div>
      <div class="seg-group">
        <button type="button" class="seg-btn" :class="{ active: tab === 'split' }" @click="tab = 'split'">
          1. Greedy Split &amp; Trap
        </button>
        <button type="button" class="seg-btn" :class="{ active: tab === 'curves' }" @click="tab = 'curves'">
          2. Impurity Curves
        </button>
        <button type="button" class="seg-btn" :class="{ active: tab === 'diagonal' }" @click="tab = 'diagonal'">
          3. Diagonal Staircase
        </button>
      </div>
    </div>

    <div class="lab-body">
      <!-- TAB 1: Interactive Split & Bishop 14.11 Trap -->
      <div v-if="tab === 'split'" class="split-grid">
        <div class="split-left">
          <div class="mode-bar">
            <span class="mini-lbl">Scenario:</span>
            <button type="button" class="chip" :class="{ active: splitMode === 'interactive' }" @click="splitMode = 'interactive'">
              2D Interactive Cut
            </button>
            <button type="button" class="chip" :class="{ active: splitMode === 'bishop1411' }" @click="splitMode = 'bishop1411'">
              Bishop Ex 14.11 Trap
            </button>
          </div>

          <template v-if="splitMode === 'interactive'">
            <svg viewBox="0 0 320 260" class="dt-svg">
              <!-- Region Shading -->
              <rect
                v-if="splitAxis === 'x1'"
                x="30"
                y="15"
                :width="Math.max(0, xToPx(threshold) - 30)"
                height="215"
                :fill="leftMajority === 0 ? 'rgba(37,99,235,0.12)' : 'rgba(225,29,72,0.12)'"
              />
              <rect
                v-if="splitAxis === 'x1'"
                :x="xToPx(threshold)"
                y="15"
                :width="Math.max(0, 300 - xToPx(threshold))"
                height="215"
                :fill="rightMajority === 0 ? 'rgba(37,99,235,0.12)' : 'rgba(225,29,72,0.12)'"
              />
              <rect
                v-if="splitAxis === 'x2'"
                x="30"
                :y="yToPx(threshold)"
                width="270"
                :height="Math.max(0, 230 - yToPx(threshold))"
                :fill="leftMajority === 0 ? 'rgba(37,99,235,0.12)' : 'rgba(225,29,72,0.12)'"
              />
              <rect
                v-if="splitAxis === 'x2'"
                x="30"
                y="15"
                width="270"
                :height="Math.max(0, yToPx(threshold) - 15)"
                :fill="rightMajority === 0 ? 'rgba(37,99,235,0.12)' : 'rgba(225,29,72,0.12)'"
              />

              <!-- Axes -->
              <line x1="30" y1="230" x2="300" y2="230" class="axis" />
              <line x1="30" y1="15" x2="30" y2="230" class="axis" />
              <text x="296" y="248" text-anchor="end" class="ax-lbl">x₁</text>
              <text x="16" y="24" class="ax-lbl">x₂</text>

              <!-- Split line -->
              <line
                v-if="splitAxis === 'x1'"
                :x1="xToPx(threshold)"
                y1="15"
                :x2="xToPx(threshold)"
                y2="230"
                class="split-line"
              />
              <line
                v-else
                x1="30"
                :y1="yToPx(threshold)"
                x2="300"
                :y2="yToPx(threshold)"
                class="split-line"
              />

              <!-- Points -->
              <g v-for="(pt, idx) in dtPoints" :key="idx">
                <circle v-if="pt.cls === 0" :cx="xToPx(pt.x1)" :cy="yToPx(pt.x2)" r="6" class="pt-0" />
                <rect v-else :x="xToPx(pt.x1) - 5.2" :y="yToPx(pt.x2) - 5.2" width="10.4" height="10.4" rx="2" class="pt-1" />
              </g>
            </svg>

            <div class="split-sliders">
              <div class="seg-group">
                <button type="button" class="seg-btn" :class="{ active: splitAxis === 'x1' }" @click="splitAxis = 'x1'">
                  Split on x₁ ≤ c
                </button>
                <button type="button" class="seg-btn" :class="{ active: splitAxis === 'x2' }" @click="splitAxis = 'x2'">
                  Split on x₂ ≤ c
                </button>
              </div>
              <div class="th-wrap">
                <span>Threshold <code>c = {{ threshold.toFixed(1) }}</code></span>
                <input v-model.number="threshold" type="range" min="0.5" max="9.5" step="0.5" class="slider" />
              </div>
            </div>
          </template>

          <!-- Bishop Ex 14.11 Side-by-Side Visual -->
          <template v-else>
            <div class="bishop-box">
              <div class="bishop-parent">
                Parent Node <strong>t</strong>: 400 Class 0, 400 Class 1
                <span class="mono-sm">(iE = 0.500 · iG = 0.500 · iH = 1.000)</span>
              </div>
              <div class="bishop-choice">
                <button type="button" class="b-card" :class="{ active: bishopSplit === 'A' }" @click="bishopSplit = 'A'">
                  <div class="b-title">Split A (Symmetric)</div>
                  <div class="b-leaves">
                    <span>tL: (300, 100)</span>
                    <span>tR: (100, 300)</span>
                  </div>
                </button>
                <button type="button" class="b-card" :class="{ active: bishopSplit === 'B' }" @click="bishopSplit = 'B'">
                  <div class="b-title">Split B (Creates Pure Leaf!)</div>
                  <div class="b-leaves">
                    <span>tL: (200, 400)</span>
                    <span class="pure-tag">tR: (200, 0) PURE</span>
                  </div>
                </button>
              </div>
              <p class="bishop-why">
                Toggle between <strong>Split A</strong> and <strong>Split B</strong>: Misclassification Error gives the
                <strong>exact same gain ΔiE = 0.250</strong> for both (blind to the pure leaf!), while
                <strong>Gini</strong> and <strong>Entropy</strong> strictly reward Split B because of their strict concavity!
              </p>
            </div>
          </template>
        </div>

        <!-- Right: Live Impurity Metrics Table -->
        <div class="split-right">
          <div class="leaf-summary">
            <div class="leaf-pill">
              <span class="lp-head">Left Child tL ({{ activeSplit.nL }} pts)</span>
              <code>C0={{ activeSplit.l0 }}, C1={{ activeSplit.l1 }}</code>
            </div>
            <div class="leaf-pill">
              <span class="lp-head">Right Child tR ({{ activeSplit.nR }} pts)</span>
              <code>C0={{ activeSplit.r0 }}, C1={{ activeSplit.r1 }}</code>
            </div>
          </div>

          <div class="imp-cards">
            <div v-for="m in impurityMetrics" :key="m.key" class="imp-card" :class="{ zero: m.gain < 0.001 }">
              <div class="imp-top">
                <span class="imp-name">{{ m.name }}</span>
                <span class="imp-gain" :class="{ good: m.gain > 0.001 }">
                  Δi = {{ m.gain.toFixed(3) }}
                </span>
              </div>
              <div class="imp-detail">
                <span>Parent: <code>{{ m.parent.toFixed(3) }}</code></span>
                <span>Left: <code>{{ m.left.toFixed(3) }}</code></span>
                <span>Right: <code>{{ m.right.toFixed(3) }}</code></span>
              </div>
              <div class="gain-track">
                <div class="gain-fill" :style="{ width: Math.min(100, m.gain * 200) + '%', background: m.color }"></div>
              </div>
            </div>
          </div>

          <div class="formula-reminder">
            <code>Δi(s, t) = i(t) − pL·i(tL) − pR·i(tR)</code>
            with <code>pL = {{ activeSplit.pL.toFixed(2) }}</code>, <code>pR = {{ activeSplit.pR.toFixed(2) }}</code>
          </div>
        </div>
      </div>

      <!-- TAB 2: Impurity Curves Comparison -->
      <div v-else-if="tab === 'curves'" class="curves-grid">
        <div class="curve-svg-wrap">
          <svg viewBox="0 0 380 250" class="dt-svg">
            <line x1="45" y1="210" x2="355" y2="210" class="axis" />
            <line x1="45" y1="20" x2="45" y2="210" class="axis" />
            <text x="200" y="238" text-anchor="middle" class="ax-lbl">Class 1 proportion π₁ = p(y=1 | t)</text>
            <text x="15" y="115" text-anchor="middle" transform="rotate(-90 15 115)" class="ax-lbl">Impurity i(t)</text>

            <!-- Ticks -->
            <text x="45" y="224" text-anchor="middle" class="tick-lbl">0.0</text>
            <text x="200" y="224" text-anchor="middle" class="tick-lbl">0.5</text>
            <text x="355" y="224" text-anchor="middle" class="tick-lbl">1.0</text>
            <text x="38" y="213" text-anchor="end" class="tick-lbl">0.0</text>
            <text x="38" y="118" text-anchor="end" class="tick-lbl">0.5</text>
            <text x="38" y="24" text-anchor="end" class="tick-lbl">1.0</text>

            <!-- Entropy (violet), Gini (blue), Misclass (rose) -->
            <polyline :points="entropyCurve" fill="none" stroke="#6d28d9" stroke-width="2.5" />
            <polyline :points="giniCurve" fill="none" stroke="#2563eb" stroke-width="2.5" />
            <polyline :points="misclassCurve" fill="none" stroke="#e11d48" stroke-width="2.3" stroke-dasharray="5 3" />

            <!-- Vertical scrubber at probeP -->
            <line :x1="pToX(probeP)" y1="20" :x2="pToX(probeP)" y2="210" stroke="#0f172a" stroke-width="1.2" stroke-dasharray="3 3" />
            <circle :cx="pToX(probeP)" :cy="valToY(ent(probeP))" r="5" fill="#6d28d9" stroke="#fff" stroke-width="1.5" />
            <circle :cx="pToX(probeP)" :cy="valToY(gini(probeP))" r="5" fill="#2563eb" stroke="#fff" stroke-width="1.5" />
            <circle :cx="pToX(probeP)" :cy="valToY(mis(probeP))" r="5" fill="#e11d48" stroke="#fff" stroke-width="1.5" />
          </svg>
        </div>

        <div class="curves-info">
          <div class="ctrl-block">
            <div class="ctrl-label-row">
              <span>Inspect class proportion <code>π₁ = {{ probeP.toFixed(2) }}</code></span>
            </div>
            <input v-model.number="probeP" type="range" min="0" max="1" step="0.01" class="slider" />
          </div>

          <div class="curve-legend">
            <div class="leg-row">
              <span class="swatch" style="background:#6d28d9"></span>
              <span>Entropy <code>iH</code> (strictly concave)</span>
              <strong>{{ ent(probeP).toFixed(3) }}</strong>
            </div>
            <div class="leg-row">
              <span class="swatch" style="background:#2563eb"></span>
              <span>Gini Index <code>iG</code> (strictly concave)</span>
              <strong>{{ gini(probeP).toFixed(3) }}</strong>
            </div>
            <div class="leg-row">
              <span class="swatch" style="background:#e11d48"></span>
              <span>Misclassification <code>iE</code> (piecewise linear)</span>
              <strong>{{ mis(probeP).toFixed(3) }}</strong>
            </div>
          </div>

          <div class="callout callout-rose" style="margin:0">
            <div class="callout-title">Why Concavity Matters on Exams</div>
            Because <strong>iE</strong> is a straight line on <code>[0, 0.5]</code> and on <code>[0.5, 1]</code>, any split whose two children stay on the same side of 0.5 lies <em>exactly on the line</em> → <strong>ΔiE = 0</strong> (premature stopping!). Strictly concave <strong>iG</strong> and <strong>iH</strong> curve strictly above every chord, guaranteeing <strong>Δi &gt; 0</strong> whenever child distributions differ.
          </div>
        </div>
      </div>

      <!-- TAB 3: Axis-Aligned Diagonal Staircase (Exercise 02 Problem 4) -->
      <div v-else class="diag-grid">
        <div class="diag-stage">
          <svg viewBox="0 0 280 280" class="dt-svg">
            <!-- Staircase cells approximating x1 + x2 <= 1 -->
            <rect
              v-for="(cell, idx) in diagCells"
              :key="idx"
              :x="20 + cell.x * 240"
              :y="20 + (1 - cell.y - cell.h) * 240"
              :width="cell.w * 240"
              :height="cell.h * 240"
              :fill="cell.cls === 0 ? 'rgba(37,99,235,0.16)' : 'rgba(225,29,72,0.15)'"
              stroke="rgba(15,23,42,0.28)"
              stroke-width="1"
            />
            <!-- True diagonal boundary x1 + x2 = 1 -->
            <line x1="20" y1="20" x2="260" y2="260" stroke="#0f172a" stroke-width="2" stroke-dasharray="6 4" />
            <rect x="20" y="20" width="240" height="240" fill="none" stroke="#94a3b8" stroke-width="1.2" />
            <text x="65" y="235" class="diag-cls cls0">True Class 0</text>
            <text x="175" y="55" class="diag-cls cls1">True Class 1</text>
          </svg>
        </div>

        <div class="diag-panel">
          <div class="ctrl-block">
            <div class="ctrl-label-row">
              <span>Tree Max Depth: <code>d = {{ diagDepth }}</code></span>
              <span>Axis-aligned leaves: <code>{{ diagCells.length }}</code></span>
            </div>
            <input v-model.number="diagDepth" type="range" min="1" max="5" step="1" class="slider" />
          </div>

          <div class="diag-stat">
            <div>
              <span class="m-lbl">Axis-Aligned Accuracy on Diagonal Boundary</span>
              <strong class="m-val">{{ (diagAccuracy * 100).toFixed(1) }}%</strong>
            </div>
            <div class="edge-bar">
              <div class="edge-fill" :style="{ width: diagAccuracy * 100 + '%' }"></div>
            </div>
          </div>

          <p class="diag-explain">
            <strong>TUM Exercise 02 Problem 4 &amp; Exam 2022 P1(b):</strong> Standard decision trees only test a single feature per node (<code>x_d ≤ c</code>), producing <strong>axis-parallel cuboids</strong>. A clean 45° diagonal boundary cannot be separated at depth 1 (max 75% accuracy!)—it forces a deep staircase unless you switch to <strong>oblique splits</strong> (<code>a·x₁ + b ≤ x₂</code>).
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

const tab = ref<"split" | "curves" | "diagonal">("split");

// Tab 1: Split & Impurity Explorer
const splitMode = ref<"interactive" | "bishop1411">("interactive");
const splitAxis = ref<"x1" | "x2">("x1");
const threshold = ref(4.5);
const bishopSplit = ref<"A" | "B">("B");

const dtPoints = [
  { x1: 1.5, x2: 2.0, cls: 0 }, { x1: 2.0, x2: 3.5, cls: 0 }, { x1: 2.5, x2: 7.5, cls: 0 },
  { x1: 3.5, x2: 2.5, cls: 0 }, { x1: 3.8, x2: 6.2, cls: 0 }, { x1: 4.0, x2: 8.4, cls: 0 },
  { x1: 5.2, x2: 1.8, cls: 0 }, { x1: 6.0, x2: 2.4, cls: 0 },
  { x1: 3.2, x2: 8.8, cls: 1 }, { x1: 5.5, x2: 6.5, cls: 1 }, { x1: 6.2, x2: 7.8, cls: 1 },
  { x1: 7.0, x2: 5.4, cls: 1 }, { x1: 7.6, x2: 8.2, cls: 1 }, { x1: 8.2, x2: 4.2, cls: 1 },
  { x1: 8.5, x2: 7.0, cls: 1 }, { x1: 9.0, x2: 3.0, cls: 1 },
];

function xToPx(x: number) {
  return 30 + (x / 10) * 270;
}
function yToPx(y: number) {
  return 230 - (y / 10) * 215;
}

function mis(p: number) {
  return 1 - Math.max(p, 1 - p);
}
function gini(p: number) {
  return 2 * p * (1 - p);
}
function ent(p: number) {
  if (p <= 0 || p >= 1) return 0;
  return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
}

const activeSplit = computed(() => {
  if (splitMode.value === "bishop1411") {
    const l0 = bishopSplit.value === "A" ? 300 : 200;
    const l1 = bishopSplit.value === "A" ? 100 : 400;
    const r0 = bishopSplit.value === "A" ? 100 : 200;
    const r1 = bishopSplit.value === "A" ? 300 : 0;
    const nL = l0 + l1;
    const nR = r0 + r1;
    const n = nL + nR;
    return { l0, l1, r0, r1, nL, nR, n, pL: nL / n, pR: nR / n };
  }
  let l0 = 0, l1 = 0, r0 = 0, r1 = 0;
  for (const pt of dtPoints) {
    const val = splitAxis.value === "x1" ? pt.x1 : pt.x2;
    if (val <= threshold.value) {
      if (pt.cls === 0) l0++;
      else l1++;
    } else {
      if (pt.cls === 0) r0++;
      else r1++;
    }
  }
  const nL = l0 + l1;
  const nR = r0 + r1;
  const n = nL + nR || 1;
  return { l0, l1, r0, r1, nL, nR, n, pL: nL / n, pR: nR / n };
});

const leftMajority = computed(() => (activeSplit.value.l0 >= activeSplit.value.l1 ? 0 : 1));
const rightMajority = computed(() => (activeSplit.value.r0 >= activeSplit.value.r1 ? 0 : 1));

const impurityMetrics = computed(() => {
  const s = activeSplit.value;
  const pParent = (s.l1 + s.r1) / s.n;
  const pLeft = s.nL ? s.l1 / s.nL : 0;
  const pRight = s.nR ? s.r1 / s.nR : 0;

  const evalMetric = (fn: (p: number) => number, key: string, name: string, color: string) => {
    const parent = fn(pParent);
    const left = s.nL ? fn(pLeft) : 0;
    const right = s.nR ? fn(pRight) : 0;
    const gain = Math.max(0, parent - s.pL * left - s.pR * right);
    return { key, name, color, parent, left, right, gain };
  };

  return [
    evalMetric(mis, "e", "Misclassification iE", "#e11d48"),
    evalMetric(gini, "g", "Gini Index iG", "#2563eb"),
    evalMetric(ent, "h", "Shannon Entropy iH", "#6d28d9"),
  ];
});

// Tab 2: Curves
const probeP = ref(0.25);
function pToX(p: number) {
  return 45 + p * 310;
}
function valToY(v: number) {
  return 210 - v * 190;
}
function makeCurve(fn: (p: number) => number) {
  const pts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const p = i / 100;
    pts.push(`${pToX(p).toFixed(1)},${valToY(fn(p)).toFixed(1)}`);
  }
  return pts.join(" ");
}
const entropyCurve = makeCurve(ent);
const giniCurve = makeCurve(gini);
const misclassCurve = makeCurve(mis);

// Tab 3: Recursive axis-aligned approximation of diagonal y > x (top-right = Class 1, bottom-left = Class 0)
const diagDepth = ref(2);
interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
  cls: 0 | 1;
}

function buildDiagCells(x: number, y: number, w: number, h: number, depth: number, splitX: boolean): Cell[] {
  // Diagonal boundary: x + (1-y) = 1 <=> y = x in standard bottom-left coords!
  // Wait: line from top-left (x=0,y=1) to bottom-right (x=1,y=0) is x + y = 1.
  // Top-right has x + y > 1 (Class 1), bottom-left has x + y <= 1 (Class 0).
  const minSum = x + y;
  const maxSum = x + w + y + h;
  if (maxSum <= 1.0001) return [{ x, y, w, h, cls: 0 }];
  if (minSum >= 0.9999) return [{ x, y, w, h, cls: 1 }];
  if (depth <= 0) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    return [{ x, y, w, h, cls: cx + cy > 1 ? 1 : 0 }];
  }
  if (splitX) {
    return [
      ...buildDiagCells(x, y, w / 2, h, depth - 1, false),
      ...buildDiagCells(x + w / 2, y, w / 2, h, depth - 1, false),
    ];
  }
  return [
    ...buildDiagCells(x, y, w, h / 2, depth - 1, true),
    ...buildDiagCells(x, y + h / 2, w, h / 2, depth - 1, true),
  ];
}

const diagCells = computed(() => buildDiagCells(0, 0, 1, 1, diagDepth.value, true));
const diagAccuracy = computed(() => {
  // Numerical integration on 80x80 grid
  let ok = 0;
  const N = 80;
  for (let i = 0; i < N; i++) {
    const gx = (i + 0.5) / N;
    for (let j = 0; j < N; j++) {
      const gy = (j + 0.5) / N;
      const trueCls = gx + gy > 1 ? 1 : 0;
      const cell = diagCells.value.find((c) => gx >= c.x && gx <= c.x + c.w && gy >= c.y && gy <= c.y + c.h);
      if (cell && cell.cls === trueCls) ok++;
    }
  }
  return ok / (N * N);
});
</script>

<style scoped>
.split-grid,
.curves-grid,
.diag-grid {
  display: grid;
  grid-template-columns: minmax(270px, 370px) minmax(0, 1fr);
  gap: 1.35rem;
  align-items: start;
}
@media (max-width: 820px) {
  .split-grid,
  .curves-grid,
  .diag-grid {
    grid-template-columns: 1fr;
  }
}

.mode-bar {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: 0.7rem;
  flex-wrap: wrap;
}
.mini-lbl {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--ink-muted);
}
.chip {
  padding: 0.28rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--ink-secondary);
}
.chip.active {
  background: var(--tum-blue);
  border-color: var(--tum-blue);
  color: #ffffff;
}

.dt-svg {
  width: 100%;
  height: auto;
  display: block;
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
}

.axis {
  stroke: #94a3b8;
  stroke-width: 1.2;
}
.ax-lbl {
  font-size: 11px;
  fill: var(--ink-muted);
  font-weight: 600;
}
.tick-lbl {
  font-size: 9.5px;
  fill: var(--ink-muted);
  font-family: var(--font-mono);
}
.split-line {
  stroke: var(--ink-primary);
  stroke-width: 2.4;
  stroke-dasharray: 6 4;
}
.pt-0 {
  fill: var(--class-0);
  stroke: #ffffff;
  stroke-width: 1.8;
}
.pt-1 {
  fill: var(--class-1);
  stroke: #ffffff;
  stroke-width: 1.8;
}

.split-sliders {
  margin-top: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.th-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink-secondary);
}
.slider {
  width: 100%;
  accent-color: var(--tum-blue);
  cursor: pointer;
}

.bishop-box {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.bishop-parent {
  font-size: 0.85rem;
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  padding: 0.6rem 0.75rem;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.mono-sm {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-muted);
}
.bishop-choice {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}
.b-card {
  text-align: left;
  padding: 0.7rem;
  border-radius: 10px;
  border: 1.5px solid var(--border-strong);
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  transition: border-color 150ms var(--ease-out), background-color 150ms var(--ease-out), transform 120ms var(--ease-out);
}
.b-card:active {
  transform: scale(0.97);
}
.b-card.active {
  border-color: var(--tum-blue);
  background: var(--tum-blue-soft);
}
.b-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--ink-primary);
}
.b-leaves {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-secondary);
}
.pure-tag {
  color: var(--accent-emerald);
  font-weight: 700;
}
.bishop-why {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.5;
  color: var(--ink-secondary);
}

.split-right {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.leaf-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}
.leaf-pill {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 9px;
  padding: 0.55rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.lp-head {
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--ink-muted);
}

.imp-cards {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.imp-card {
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.65rem 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.imp-card.zero {
  border-color: #fda4af;
  background: var(--accent-rose-soft);
}
.imp-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.imp-name {
  font-size: 0.84rem;
  font-weight: 700;
}
.imp-gain {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--accent-rose);
}
.imp-gain.good {
  color: var(--accent-emerald);
}
.imp-detail {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
  font-size: 0.76rem;
  color: var(--ink-muted);
}
.gain-track {
  height: 6px;
  border-radius: 999px;
  background: var(--bg-muted);
  overflow: hidden;
}
.gain-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 180ms var(--ease-out);
}
.formula-reminder {
  font-size: 0.78rem;
  color: var(--ink-muted);
  text-align: center;
}

.curves-info,
.diag-panel {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.ctrl-label-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink-secondary);
}
.curve-legend {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.75rem 0.9rem;
}
.leg-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.82rem;
}
.leg-row strong {
  margin-left: auto;
  font-family: var(--font-mono);
}
.swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  flex-shrink: 0;
}

.diag-cls {
  font-size: 11px;
  font-weight: 700;
}
.diag-cls.cls0 {
  fill: var(--class-0);
}
.diag-cls.cls1 {
  fill: var(--class-1);
}
.diag-stat {
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 0.75rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.m-lbl {
  display: block;
  font-size: 0.74rem;
  color: var(--ink-muted);
  font-weight: 600;
}
.m-val {
  font-family: var(--font-mono);
  font-size: 1.05rem;
  color: var(--ink-primary);
}
.edge-bar {
  height: 8px;
  border-radius: 999px;
  background: var(--bg-muted);
  overflow: hidden;
}
.edge-fill {
  height: 100%;
  background: var(--tum-blue);
  transition: width 180ms var(--ease-out);
}
.diag-explain {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.55;
  color: var(--ink-secondary);
}
</style>
