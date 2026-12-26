// Clean, self-contained inline teaching SVGs for Ch02-Ch09 guided steps.
const blue = '#2563eb', orange = '#ea580c', red = '#e11d48', green = '#059669', violet = '#7c3aed'
const ink = '#1e293b', muted = '#64748b', grid = '#e2e8f0'

function svg(w: number, h: number, alt: string, body: string) {
  return `<svg viewBox="0 0 ${w} ${h}" class="exam-fig-svg" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${w}" height="${h}" fill="#ffffff"/>
    <g font-family="Arial, sans-serif" font-size="13" fill="${ink}" text-anchor="middle">${body}</g>
  </svg>`
}

function txt(x: number, y: number, value: string, color = ink, size = 13, anchor = 'middle') {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${value}</text>`
}

function path(d: string, stroke = ink, width = 2, fill = 'none', extra = '') {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`
}

// =========================================================================
// CH02: PROBABILISTIC INFERENCE
// =========================================================================
function ch02BetaUpdate() {
  // Plot Beta(2,2) prior (max=1.5 at 0.5), scaled likelihood theta^7(1-theta)^3 (peak at 0.7), Beta(9,5) posterior (peak at 8/12=0.667, max~3.05)
  const ox = 64, oy = 212, pw = 480, ph = 152
  const sx = (t: number) => ox + t * pw
  const sy = (v: number) => oy - (v / 3.4) * ph
  const curve = (fn: (t: number) => number, stroke: string, fill: string, dash = '') => {
    const pts: string[] = []
    for (let i = 0; i <= 80; i++) {
      const t = i / 80
      pts.push(`${sx(t).toFixed(1)},${sy(fn(t)).toFixed(1)}`)
    }
    const area = `M${ox},${oy} L${pts.join(' L')} L${ox + pw},${oy} Z`
    return (fill !== 'none' ? `<path d="${area}" fill="${fill}"/>` : '') +
      `<path d="M${pts.join(' L')}" fill="none" stroke="${stroke}" stroke-width="2.4" ${dash}/>`
  }
  const beta22 = (t: number) => 6 * t * (1 - t)
  // Beta(9,5): B(9,5) = 8!*4!/13! = 1/6435
  const beta95 = (t: number) => 6435 * Math.pow(t, 8) * Math.pow(1 - t, 4)
  // Scaled likelihood peaking at y=2.3 at t=0.7
  const likPeak = Math.pow(0.7, 7) * Math.pow(0.3, 3)
  const lik = (t: number) => 2.3 * (Math.pow(t, 7) * Math.pow(1 - t, 3)) / likPeak

  let gridLines = ''
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    gridLines += path(`M${sx(t)} ${oy - ph}V${oy}`, grid, 1) + txt(sx(t), oy + 19, String(t), muted, 12)
  }
  const modeX = sx(8 / 12), mleX = sx(0.7), priorX = sx(0.5)
  return svg(600, 260, 'Beta(2,2) prior combines with 7 heads and 3 tails to form a Beta(9,5) posterior whose MAP mode 0.67 lies between the prior mode 0.50 and MLE 0.70.',
    txt(300, 22, 'Conjugate Beta-Binomial Updating: Prior + Data (7H, 3T) → Posterior', ink, 14) +
    gridLines +
    path(`M${ox} ${oy - ph}V${oy}H${ox + pw}`, ink, 1.5) +
    curve(beta22, muted, 'rgba(100,116,139,0.08)', 'stroke-dasharray="5 4"') +
    curve(lik, orange, 'rgba(234,88,12,0.08)', 'stroke-dasharray="3 3"') +
    curve(beta95, blue, 'rgba(37,99,235,0.12)') +
    path(`M${priorX} ${oy}V${sy(1.5)}`, muted, 1.3, 'none', 'stroke-dasharray="3 3"') +
    path(`M${modeX} ${oy}V${sy(beta95(8 / 12))}`, blue, 1.8) +
    path(`M${mleX} ${oy}V${sy(2.3)}`, orange, 1.5, 'none', 'stroke-dasharray="3 3"') +
    txt(priorX - 48, sy(1.55), 'Prior Beta(2,2)', muted, 12) +
    txt(priorX - 48, sy(1.22), 'mode = 0.50', muted, 11) +
    txt(modeX - 58, sy(2.85), 'Posterior Beta(9,5)', blue, 12) +
    txt(modeX - 58, sy(2.50), 'MAP = 8/12 ≈ 0.67', blue, 11) +
    txt(mleX + 62, sy(2.35), 'Likelihood (7H, 3T)', orange, 12) +
    txt(mleX + 62, sy(2.02), 'MLE = 7/10 = 0.70', orange, 11) +
    txt(ox + pw / 2, 248, 'Parameter θ (coin bias)', ink, 12)
  )
}

function ch02ShiftedExp() {
  // Left panel: Shifted Exp L(theta) increases monotonically up to x_min = 3.5 then drops to 0.
  // Right panel: Uniform U(0,b) L(b) = 0 for b < x_max = 5 then drops as b^-N.
  const left = (() => {
    const ox = 46, oy = 198, pw = 220, ph = 128
    const sx = (v: number) => ox + (v / 6) * pw
    const sy = (v: number) => oy - v * ph
    const pts: string[] = []
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * 3.5
      pts.push(`${sx(t).toFixed(1)},${sy(Math.exp((t - 3.5) * 0.9)).toFixed(1)}`)
    }
    return txt(156, 24, 'Shifted Exp: L(θ) peaks at min xᵢ', ink, 13) +
      path(`M${ox} ${oy - ph}V${oy}H${ox + pw}`, ink, 1.4) +
      `<path d="M${pts.join(' L')}" fill="none" stroke="${blue}" stroke-width="2.6"/>` +
      path(`M${sx(3.5)} ${sy(1)}V${oy}`, blue, 1.6, 'none', 'stroke-dasharray="4 3"') +
      path(`M${sx(3.5)} ${oy}H${ox + pw}`, red, 2.4) +
      `<circle cx="${sx(3.5)}" cy="${sy(1)}" r="4.5" fill="${blue}"/>` +
      txt(sx(3.5), oy + 18, 'x_min', blue, 12) +
      txt(sx(4.8), sy(0.28), 'L(θ) = 0', red, 12) +
      txt(sx(1.7), sy(0.56), 'strictly increasing', blue, 11) +
      txt(156, 236, 'θ̂_MLE = minᵢ xᵢ (not dL/dθ = 0!)', blue, 12)
  })()
  const right = (() => {
    const ox = 340, oy = 198, pw = 220, ph = 128
    const sx = (v: number) => ox + (v / 10) * pw
    const sy = (v: number) => oy - v * ph
    const pts: string[] = []
    for (let i = 0; i <= 40; i++) {
      const b = 5 + (i / 40) * 5
      pts.push(`${sx(b).toFixed(1)},${sy(Math.pow(5 / b, 3)).toFixed(1)}`)
    }
    return txt(450, 24, 'Uniform U(0, b): L(b) peaks at max xᵢ', ink, 13) +
      path(`M${ox} ${oy - ph}V${oy}H${ox + pw}`, ink, 1.4) +
      path(`M${ox} ${oy}H${sx(5)}`, red, 2.4) +
      `<path d="M${pts.join(' L')}" fill="none" stroke="${green}" stroke-width="2.6"/>` +
      path(`M${sx(5)} ${sy(1)}V${oy}`, green, 1.6, 'none', 'stroke-dasharray="4 3"') +
      `<circle cx="${sx(5)}" cy="${sy(1)}" r="4.5" fill="${green}"/>` +
      txt(sx(5), oy + 18, 'x_max', green, 12) +
      txt(sx(2.4), sy(0.28), 'L(b) = 0', red, 12) +
      txt(sx(7.6), sy(0.58), 'strictly decreasing', green, 11) +
      txt(450, 236, 'b̂_MLE = maxᵢ xᵢ (boundary optimum)', green, 12)
  })()
  return svg(600, 252, 'Boundary MLE optima for Shifted Exponential (peaks at x_min) and Uniform U(0,b) (peaks at x_max), where setting derivative to zero fails.',
    left + path('M300 18V242', grid, 1) + right
  )
}

// =========================================================================
// CH03: LINEAR REGRESSION & REGULARIZATION
// =========================================================================
function ch03L1L2Contours() {
  // Exact quadratic loss Q(w1, w2) = ((w1 - a)/s1)^2 + ((w2 - b)/s2)^2
  // At (0, r) = (0, 56), gradient (-a/s1^2, (r - b)/s2^2) = (-13.06, -22) lies strictly inside
  // the L1 diamond's normal cone |g1| < |g2|, so the FIRST contact with the diamond is EXACTLY (0, 56)!
  const r = 56, a = 40, b = 78, s1 = 1.75, s2 = 1.0
  const Q = (w1: number, w2: number) => ((w1 - a) / s1) ** 2 + ((w2 - b) / s2) ** 2
  const kL1 = Math.sqrt(Q(0, r)) // exact level touching diamond corner (0, r)
  let bestQ = Infinity, l2W1 = 0, l2W2 = r
  for (let i = 0; i <= 2000; i++) {
    const th = (i / 2000) * (Math.PI / 2)
    const w1 = r * Math.cos(th), w2 = r * Math.sin(th)
    const q = Q(w1, w2)
    if (q < bestQ) { bestQ = q; l2W1 = w1; l2W2 = w2 }
  }
  const kL2 = Math.sqrt(bestQ) // exact level tangent to L2 circle at (l2W1, l2W2)

  const panel = (ox: number, title: string, isL1: boolean, note: string) => {
    const cx = ox + 125, cy = 156
    const axes = path(`M${cx - 95} ${cy}H${cx + 105}M${cx} ${cy - 102}V${cy + 78}`, '#94a3b8', 1.2) +
      txt(cx + 108, cy + 4, 'w₁', muted, 12, 'start') + txt(cx, cy - 108, 'w₂', muted, 12)
    const region = isL1
      ? `<polygon points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}" fill="rgba(234,88,12,0.14)" stroke="${orange}" stroke-width="2.2"/>`
      : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(37,99,235,0.12)" stroke="${blue}" stroke-width="2.2"/>`
    const wOlsX = cx + a, wOlsY = cy - b
    const kHit = isL1 ? kL1 : kL2
    const ellipses = [0.35 * kHit, 0.68 * kHit, kHit].map((k, i) =>
      `<ellipse cx="${wOlsX}" cy="${wOlsY}" rx="${(k * s1).toFixed(1)}" ry="${(k * s2).toFixed(1)}" fill="none" stroke="${i === 2 ? ink : '#94a3b8'}" stroke-width="${i === 2 ? 1.8 : 1.1}" stroke-dasharray="${i === 2 ? '' : '4 3'}"/>`
    ).join('')
    const hitX = isL1 ? cx : cx + l2W1
    const hitY = isL1 ? cy - r : cy - l2W2
    const col = isL1 ? orange : blue
    return txt(cx, 22, title, ink, 13) + axes + region + ellipses +
      `<circle cx="${wOlsX}" cy="${wOlsY}" r="4" fill="${ink}"/>` + txt(wOlsX + 26, wOlsY - 4, 'ŵ_OLS', ink, 11) +
      `<circle cx="${hitX.toFixed(1)}" cy="${hitY.toFixed(1)}" r="5" fill="${col}"/>` +
      txt(hitX - (isL1 ? 50 : 46), hitY + (isL1 ? 16 : 16), isL1 ? 'ŵ_LASSO (w₁ = 0)' : 'ŵ_Ridge (w₁, w₂ ≠ 0)', col, 11) +
      txt(cx, 252, note, col, 12)
  }
  return svg(620, 266, 'L2 Ridge constraint disk meets loss ellipses off-axis (both weights nonzero), while L1 LASSO diamond hits a corner on the w2 axis (exact sparsity w1 = 0).',
    panel(22, 'Ridge (L₂ ball): smooth shrinkage', false, 'Shrinks weights smoothly; rarely exact 0') +
    path('M310 18V254', grid, 1) +
    panel(332, 'LASSO (L₁ diamond): exact sparsity', true, 'Corners on axes force exact zeros (w₁ = 0)')
  )
}

function ch03BiasVariance() {
  const ox = 66, oy = 206, pw = 474, ph = 148
  const sx = (u: number) => ox + u * pw
  const sy = (v: number) => oy - v * ph
  const curve = (fn: (u: number) => number, stroke: string, dash = '', w = 2.2) => {
    const pts: string[] = []
    for (let i = 0; i <= 60; i++) {
      const u = i / 60
      pts.push(`${sx(u).toFixed(1)},${sy(fn(u)).toFixed(1)}`)
    }
    return `<path d="M${pts.join(' L')}" fill="none" stroke="${stroke}" stroke-width="${w}" ${dash}/>`
  }
  const noise = () => 0.14
  const bias2 = (u: number) => 0.62 * Math.exp(-4.2 * u) + 0.02
  const vari = (u: number) => 0.02 + 0.56 * Math.pow(u, 2.7)
  const total = (u: number) => noise() + bias2(u) + vari(u)
  const optU = 0.45
  return svg(600, 252, 'Expected test MSE decomposes into squared bias (falling with complexity), variance (rising with complexity), and irreducible noise floor, forming a U-shaped optimum.',
    txt(300, 22, 'Bias-Variance Trade-off: Test MSE = Bias² + Variance + σ²', ink, 14) +
    path(`M${ox} ${oy - ph}V${oy}H${ox + pw}`, ink, 1.5) +
    curve(noise, muted, 'stroke-dasharray="5 4"', 1.5) +
    curve(bias2, blue, 'stroke-dasharray="4 3"', 2.2) +
    curve(vari, orange, 'stroke-dasharray="4 3"', 2.2) +
    curve(total, red, '', 2.8) +
    path(`M${sx(optU)} ${oy}V${sy(total(optU))}`, green, 1.6, 'none', 'stroke-dasharray="3 3"') +
    `<circle cx="${sx(optU)}" cy="${sy(total(optU))}" r="4.5" fill="${green}"/>` +
    txt(sx(0.14), sy(0.84), 'Underfitting', blue, 12) +
    txt(sx(0.84), sy(0.84), 'Overfitting', orange, 12) +
    txt(sx(0.18), sy(0.42), 'Bias²', blue, 12) +
    txt(sx(0.80), sy(0.36), 'Variance', orange, 12) +
    txt(sx(0.56), sy(0.68), 'Total Test MSE', red, 12) +
    txt(sx(0.87), sy(0.18), 'Irreducible σ²', muted, 11) +
    txt(sx(optU), oy + 18, 'Optimal complexity', green, 12) +
    txt(ox + pw / 2, 244, 'Model Complexity (e.g., polynomial degree M or 1/λ) →', ink, 12)
  )
}

// =========================================================================
// CH04: LINEAR CLASSIFICATION
// =========================================================================
function ch04HyperplaneGeom() {
  const ox = 86, oy = 212
  const axes = path(`M${ox} 36V${oy}H520`, ink, 1.4) +
    txt(532, oy + 4, 'x₁', ink, 12, 'start') + txt(ox, 28, 'x₂', ink, 12)
  // Hyperplane: x1 + x2 = 4 in visual coords: line from (165, 58) to (395, 224)
  const hp = path('M165 54L395 224', blue, 2.8)
  // Normal vector w perpendicular to line (pointing up-right: direction (170, -230) normalized)
  const wArrow = path('M275 135L326 66', violet, 2.6) + path('M316 68L326 66L325 77', violet, 2.2)
  // Origin perpendicular foot on line: approximate foot (225, 100) from origin (86, 212)
  const origDist = path(`M${ox} ${oy}L222 96`, muted, 1.6, 'none', 'stroke-dasharray="4 3"')
  // Query x above line at (388, 92), foot on line at (326, 173)
  const qx = 398, qy = 88, fx = 335, fy = 179
  const rDist = path(`M${fx} ${fy}L${qx} ${qy}`, green, 2.2, 'none', 'stroke-dasharray="4 3"')
  return svg(600, 256, 'Hyperplane w^T x + w0 = 0 with normal vector w, origin offset -w0/||w||, and signed distance r(x) = (w^T x + w0)/||w||.',
    txt(300, 22, 'Linear Hyperplane Geometry: wᵀx + w₀ = 0', ink, 14) +
    axes + hp + wArrow + origDist + rDist +
    `<circle cx="${qx}" cy="${qy}" r="5" fill="${green}"/>` +
    txt(qx + 14, qy - 6, 'x (Class 1)', green, 12, 'start') +
    txt(338, 62, 'normal w', violet, 12, 'start') +
    txt(148, 138, '-w₀ / ||w||₂', muted, 12) +
    txt(388, 146, 'r(x) = (wᵀx + w₀) / ||w||₂', green, 12, 'start') +
    txt(455, 200, 'wᵀx + w₀ = 0', blue, 12) +
    txt(160, 192, 'wᵀx + w₀ < 0 (Class 0)', red, 11)
  )
}

function ch04LdaQda() {
  const left = (() => {
    const cx = 148
    return txt(cx, 24, 'LDA: Shared Σ₀ = Σ₁ → Linear', ink, 13) +
      `<ellipse cx="96" cy="148" rx="44" ry="26" transform="rotate(-25 96 148)" fill="rgba(37,99,235,0.12)" stroke="${blue}" stroke-width="2"/>` +
      `<ellipse cx="198" cy="112" rx="44" ry="26" transform="rotate(-25 198 112)" fill="rgba(225,29,72,0.12)" stroke="${red}" stroke-width="2"/>` +
      path('M112 46L184 218', ink, 2.4) +
      txt(82, 152, 'μ₀', blue, 12) + txt(210, 116, 'μ₁', red, 12) +
      txt(cx, 240, 'Quadratic xᵀΣ⁻¹x terms cancel!', blue, 12)
  })()
  const right = (() => {
    const cx = 456
    return txt(cx, 24, 'QDA: Unequal Σ₀ ≠ Σ₁ → Curved', ink, 13) +
      `<ellipse cx="404" cy="148" rx="30" ry="22" fill="rgba(37,99,235,0.12)" stroke="${blue}" stroke-width="2"/>` +
      `<ellipse cx="508" cy="116" rx="56" ry="30" transform="rotate(24 508 116)" fill="rgba(225,29,72,0.12)" stroke="${red}" stroke-width="2"/>` +
      path('M372 48 Q476 136 392 218', ink, 2.4) +
      txt(404, 152, 'μ₀', blue, 12) + txt(508, 120, 'μ₁', red, 12) +
      txt(cx, 240, 'Quadratic xᵀ(Σ₁⁻¹ − Σ₀⁻¹)x survives', red, 12)
  })()
  return svg(600, 256, 'LDA with shared covariance produces a straight linear boundary, while QDA with unequal covariances produces a curved quadratic boundary.',
    left + path('M300 18V244', grid, 1) + right
  )
}

// =========================================================================
// CH05: CONVEXITY & OPTIMIZATION
// =========================================================================
function ch05ConvexChord() {
  const ox = 66, oy = 206, pw = 468, ph = 148
  const sx = (x: number) => ox + ((x + 2) / 4) * pw
  const sy = (y: number) => oy - (y / 4.5) * ph
  const pts: string[] = []
  for (let i = 0; i <= 60; i++) {
    const x = -2 + (i / 60) * 4
    pts.push(`${sx(x).toFixed(1)},${sy(x * x).toFixed(1)}`)
  }
  const x1 = -1.4, x2 = 1.6, xm = 0.1
  const y1 = x1 * x1, y2 = x2 * x2, ymChord = 0.5 * (y1 + y2), ymCurve = xm * xm
  // Tangent at x = 0.8: y = 0.64 + 1.6(x - 0.8)
  const xt = 0.8, yt = xt * xt
  const tanL = yt + 1.6 * (-0.5 - xt), tanR = yt + 1.6 * (2.0 - xt)
  return svg(600, 252, 'Convex curve lies below every secant chord and above every tangent line.',
    txt(300, 22, 'Convex Function: Chord Lies Above Curve, Tangent Lies Below', ink, 14) +
    path(`M${ox} ${oy}H${ox + pw}`, ink, 1.3) +
    `<path d="M${pts.join(' L')}" fill="none" stroke="${blue}" stroke-width="2.6"/>` +
    path(`M${sx(x1)} ${sy(y1)}L${sx(x2)} ${sy(y2)}`, orange, 2.2) +
    path(`M${sx(xm)} ${sy(ymChord)}V${sy(ymCurve)}`, orange, 1.5, 'none', 'stroke-dasharray="4 3"') +
    path(`M${sx(-0.5)} ${sy(tanL)}L${sx(2.0)} ${sy(tanR)}`, green, 2, 'none', 'stroke-dasharray="5 3"') +
    `<circle cx="${sx(x1)}" cy="${sy(y1)}" r="4.5" fill="${orange}"/>` +
    `<circle cx="${sx(x2)}" cy="${sy(y2)}" r="4.5" fill="${orange}"/>` +
    `<circle cx="${sx(xm)}" cy="${sy(ymChord)}" r="4" fill="${orange}"/>` +
    `<circle cx="${sx(xm)}" cy="${sy(ymCurve)}" r="4" fill="${blue}"/>` +
    `<circle cx="${sx(xt)}" cy="${sy(yt)}" r="4" fill="${green}"/>` +
    txt(sx(xm) - 4, sy(ymChord) - 12, 'λf(x) + (1−λ)f(y)', orange, 12) +
    txt(sx(xm) - 52, sy(ymCurve) - 12, 'f(λx + (1−λ)y)', blue, 12) +
    txt(sx(1.55), sy(0.85), 'Tangent ≤ f', green, 12) +
    txt(300, 238, 'Global minimum at ∇f(x*) = 0 (no bad local minima)', ink, 12)
  )
}

function ch05GdStepsize() {
  const mini = (ox: number, title: string, color: string, steps: number[], note: string) => {
    const cx = ox + 88, oy = 186, w = 152, h = 116
    const sx = (x: number) => cx + (x / 2.2) * (w / 2)
    const sy = (y: number) => oy - (y / 4.8) * h
    const pts: string[] = []
    for (let i = 0; i <= 40; i++) {
      const x = -2.1 + (i / 40) * 4.2
      pts.push(`${sx(x).toFixed(1)},${sy(x * x).toFixed(1)}`)
    }
    let jumps = ''
    for (let i = 0; i < steps.length - 1; i++) {
      jumps += path(`M${sx(steps[i])} ${sy(steps[i] ** 2)}L${sx(steps[i + 1])} ${sy(steps[i + 1] ** 2)}`, color, 1.8)
    }
    const dots = steps.map((v) => `<circle cx="${sx(v)}" cy="${sy(v * v)}" r="3.6" fill="${color}"/>`).join('')
    return txt(cx, 24, title, color, 12) +
      `<path d="M${pts.join(' L')}" fill="none" stroke="#94a3b8" stroke-width="1.8"/>` +
      jumps + dots +
      txt(cx, 224, note, ink, 11)
  }
  return svg(600, 244, 'Three GD step-size regimes on 1D quadratic: monotone decay for eta < 1/a, damped oscillation for 1/a < eta < 2/a, divergence for eta > 2/a.',
    mini(12, '0 < η < 1/L (Monotone)', green, [-1.8, -1.08, -0.65, -0.39], 'Smooth convergence') +
    path('M204 16V232', grid, 1) +
    mini(212, '1/L < η < 2/L (Oscillates)', orange, [-1.8, 1.26, -0.88, 0.62], 'Overshoots yet shrinks') +
    path('M404 16V232', grid, 1) +
    mini(412, 'η > 2/L (Diverges!)', red, [-0.9, 1.17, -1.52, 1.98], 'Explodes to ∞')
  )
}

// =========================================================================
// CH06: DEEP LEARNING & BACKPROPAGATION
// =========================================================================
function ch06ResidualDag() {
  const box = (x: number, y: number, w: number, h: number, label: string, bg: string, stroke: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${bg}" stroke="${stroke}" stroke-width="1.8"/>` +
    txt(x + w / 2, y + h / 2 + 5, label, stroke, 13)
  return svg(620, 240, 'Residual block z = x + f(x) sums forward paths and adds a direct +1 highway in the backward pass: dL/dx = dL/dz * (1 + f\'(x)).',
    txt(310, 22, 'Residual Connection: Multi-Path Chain Rule (Forward & Backward)', ink, 14) +
    // Forward arrows
    path('M98 124H186M314 124H376M426 124H494', blue, 2.2) +
    // Skip connection arc
    path('M136 124V58H401V99', green, 2.4) +
    path('M396 92L401 99L406 92', green, 2) +
    // Backward arrows below
    path('M494 176H104', red, 2, 'none', 'stroke-dasharray="5 3"') +
    path('M112 171L104 176L112 181', red, 2) +
    box(34, 104, 64, 40, 'x', '#eff6ff', blue) +
    box(186, 104, 128, 40, 'f(x; W)', '#fff7ed', orange) +
    `<circle cx="401" cy="124" r="24" fill="#ecfdf5" stroke="${green}" stroke-width="2"/>` + txt(401, 129, '+', green, 18) +
    box(494, 104, 92, 40, 'z → L', '#eff6ff', blue) +
    txt(268, 48, 'Skip branch: +x  (backward local slope = 1)', green, 12) +
    txt(250, 162, 'Main branch: local slope = f\'(x)', orange, 12) +
    txt(310, 206, 'Backward pass sums both paths:  ∂L/∂x = (∂L/∂z) · (1 + f\'(x))', red, 13) +
    txt(310, 226, 'Even if f\'(x) ≈ 0, gradient flows cleanly through the +1 highway!', muted, 11)
  )
}

function ch06Activations() {
  const panel = (ox: number, title: string, fn: (x: number) => number, dfn: (x: number) => number, col: string, note: string) => {
    const cx = ox + 90, oy = 166, w = 152, h = 104
    const sx = (x: number) => cx + (x / 4) * (w / 2)
    const sy = (y: number) => oy - (y / 2.2) * h
    const pts = (f: (x: number) => number) => {
      const a: string[] = []
      for (let i = 0; i <= 50; i++) {
        const x = -4 + (i / 50) * 8
        a.push(`${sx(x).toFixed(1)},${sy(Math.max(-0.4, Math.min(2.2, f(x)))).toFixed(1)}`)
      }
      return a.join(' L')
    }
    return txt(cx, 24, title, ink, 13) +
      path(`M${cx - w / 2} ${oy}H${cx + w / 2}M${cx} ${oy - h}V${oy + 22}`, '#94a3b8', 1.1) +
      `<path d="M${pts(fn)}" fill="none" stroke="${col}" stroke-width="2.4"/>` +
      `<path d="M${pts(dfn)}" fill="none" stroke="${red}" stroke-width="1.8" stroke-dasharray="4 3"/>` +
      txt(cx, 224, note, muted, 11)
  }
  const sig = (x: number) => 1 / (1 + Math.exp(-x))
  return svg(600, 244, 'Sigmoid derivative peaks at 0.25 and vanishes in tails; ReLU has slope 1 for positive inputs and 0 for negative; LeakyReLU keeps a small slope alpha for negative inputs.',
    panel(12, 'Sigmoid σ(z)', sig, (x) => sig(x) * (1 - sig(x)), blue, 'max σ\'(0) = 0.25 → vanishes!') +
    path('M204 16V232', grid, 1) +
    panel(212, 'ReLU max(0, z)', (x) => Math.max(0, x * 0.55), (x) => (x > 0 ? 1 : 0), green, 'slope 1 (z>0), dead 0 (z<0)') +
    path('M404 16V232', grid, 1) +
    panel(412, 'LeakyReLU', (x) => (x > 0 ? x * 0.55 : x * 0.12), (x) => (x > 0 ? 1 : 0.2), violet, 'slope α > 0 avoids dead units')
  )
}

// =========================================================================
// CH07: SVM & KERNELS
// =========================================================================
function ch07SvmMargin() {
  return svg(600, 260, 'SVM maximum margin hyperplane w^T x + b = 0 with margin slabs ±1 of width 2/||w||, support vectors on the margin, and a slack violation xi > 0.',
    txt(300, 22, 'Soft-Margin SVM: Margin Width 2 / ||w||₂, Support Vectors & Slack ξᵢ', ink, 14) +
    // Shaded margin slab between diagonal lines
    `<polygon points="155,44 265,44 435,220 325,220" fill="rgba(37,99,235,0.08)"/>` +
    path('M210 44L380 220', ink, 2.6) +
    path('M155 44L325 220', blue, 1.8, 'none', 'stroke-dasharray="5 4"') +
    path('M265 44L435 220', red, 1.8, 'none', 'stroke-dasharray="5 4"') +
    // Margin width arrow
    path('M235 127L290 73', violet, 2.2) +
    txt(318, 66, 'Margin = 2 / ||w||₂', violet, 12, 'start') +
    // Blue class (-1) points
    `<circle cx="105" cy="112" r="5" fill="${blue}"/>` +
    `<circle cx="140" cy="176" r="5" fill="${blue}"/>` +
    // Blue support vector on -1 slab (x=220, y=111)
    `<circle cx="220" cy="111" r="6" fill="${blue}" stroke="${ink}" stroke-width="2"/>` +
    txt(160, 108, 'SV (0 < αᵢ* < C)', blue, 11) +
    txt(86, 196, 'αᵢ* = 0 (safe)', muted, 11) +
    // Red class (+1) points
    `<rect x="448" y="88" width="10" height="10" rx="2" fill="${red}"/>` +
    `<rect x="478" y="148" width="10" height="10" rx="2" fill="${red}"/>` +
    // Red support vector on +1 slab (x=366, y=148)
    `<rect x="361" y="143" width="11" height="11" rx="2" fill="${red}" stroke="${ink}" stroke-width="2"/>` +
    txt(438, 174, 'SV on margin', red, 11) +
    // Violating red point inside margin (x=286, y=156) with slack arrow
    `<rect x="281" y="151" width="11" height="11" rx="2" fill="${orange}" stroke="${ink}" stroke-width="2"/>` +
    path('M292 151L332 113', orange, 1.8, 'none', 'stroke-dasharray="3 2"') +
    txt(254, 185, 'ξᵢ > 0 (αᵢ* = C)', orange, 11) +
    txt(300, 244, 'wᵀx + b = −1   |   wᵀx + b = 0   |   wᵀx + b = +1', ink, 12)
  )
}

function ch07KernelLift() {
  const left = (() => {
    const cx = 148, cy = 136
    return txt(cx, 24, 'Original 2D XOR (Not Linearly Separable)', ink, 13) +
      path(`M46 ${cy}H250M${cx} 44V216`, '#94a3b8', 1.2) +
      `<circle cx="${cx - 48}" cy="${cy - 44}" r="6" fill="${blue}"/>` +
      `<circle cx="${cx + 48}" cy="${cy + 44}" r="6" fill="${blue}"/>` +
      `<rect x="${cx + 42}" y="${cy - 50}" width="12" height="12" rx="2" fill="${red}"/>` +
      `<rect x="${cx - 54}" y="${cy + 38}" width="12" height="12" rx="2" fill="${red}"/>` +
      txt(cx + 48, cy - 58, '(+1,+1) +', red, 11) + txt(cx - 48, cy + 66, '(−1,−1) +', red, 11) +
      txt(cx - 48, cy - 58, '(−1,+1) −', blue, 11) + txt(cx + 48, cy + 66, '(+1,−1) −', blue, 11) +
      txt(cx, 240, 'No straight line separates + and −', red, 12)
  })()
  const right = (() => {
    const cx = 456, cy = 136
    return txt(cx, 24, 'Feature Map φ₃ = x₁x₂ (Linearly Separable!)', ink, 13) +
      path(`M354 ${cy}H558M${cx} 44V216`, '#94a3b8', 1.2) +
      path('M366 136H548', green, 2.4, 'none', 'stroke-dasharray="6 4"') +
      `<rect x="${cx - 46}" y="${cy - 56}" width="12" height="12" rx="2" fill="${red}"/>` +
      `<rect x="${cx + 36}" y="${cy - 56}" width="12" height="12" rx="2" fill="${red}"/>` +
      `<circle cx="${cx - 40}" cy="${cy + 50}" r="6" fill="${blue}"/>` +
      `<circle cx="${cx + 42}" cy="${cy + 50}" r="6" fill="${blue}"/>` +
      txt(510, cy - 10, 'x₁x₂ = 0', green, 12) +
      txt(cx, cy - 70, 'x₁x₂ = +1 (Class +1)', red, 11) +
      txt(cx, cy + 74, 'x₁x₂ = −1 (Class −1)', blue, 11) +
      txt(cx, 240, 'Kernel k(x, z) = (xᵀz + 1)² computes φ implicitly', green, 12)
  })()
  return svg(600, 256, 'XOR is not linearly separable in 2D, but adding the interaction coordinate x1*x2 separates both classes cleanly along x1*x2 = 0.',
    left + path('M300 18V244', grid, 1) + right
  )
}

// =========================================================================
// CH08: DIMENSIONALITY REDUCTION (PCA & SVD)
// =========================================================================
function ch08PcaProj() {
  const cx = 290, cy = 136
  // Tilted cloud along angle -26 deg (unit vector (0.9, -0.44))
  const pts: [number, number][] = [
    [-110, 48], [-82, 22], [-56, 44], [-34, 6], [-12, 26],
    [14, -22], [44, -6], [68, -42], [96, -24], [116, -58]
  ]
  const ux = 0.9, uy = -0.436
  const dots = pts.map(([dx, dy]) => {
    const px = cx + dx, py = cy + dy
    const proj = dx * ux + dy * uy
    const qx = cx + proj * ux, qy = cy + proj * uy
    return path(`M${px.toFixed(1)} ${py.toFixed(1)}L${qx.toFixed(1)} ${qy.toFixed(1)}`, red, 1.4, 'none', 'stroke-dasharray="3 2"') +
      `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" fill="${blue}"/>`
  }).join('')
  return svg(600, 252, 'PCA projects centered data onto principal eigenvector u1 maximizing variance lambda1 and minimizing orthogonal squared residuals lambda2.',
    txt(300, 22, 'PCA Equivalence: Max Projected Variance (λ₁) = Min Orthogonal Error (λ₂)', ink, 14) +
    path(`M88 ${cy}H492M${cx} 40V220`, grid, 1.2) +
    // Principal line u1 and orthogonal u2
    path(`M${(cx - 155 * ux).toFixed(1)} ${(cy - 155 * uy).toFixed(1)}L${(cx + 155 * ux).toFixed(1)} ${(cy + 155 * uy).toFixed(1)}`, green, 2.4) +
    path(`M${(cx - 65 * (-uy)).toFixed(1)} ${(cy - 65 * ux).toFixed(1)}L${(cx + 65 * (-uy)).toFixed(1)} ${(cy + 65 * ux).toFixed(1)}`, muted, 1.5, 'none', 'stroke-dasharray="4 3"') +
    dots +
    txt(458, 66, 'PC1 u₁ (var = λ₁)', green, 12, 'start') +
    txt(214, 64, 'PC2 u₂ (var = λ₂)', muted, 12, 'end') +
    txt(442, 178, 'Orthogonal residuals', red, 12, 'start') +
    txt(442, 195, '(sum of sq = N·λ₂)', red, 11, 'start') +
    txt(300, 238, 'Total variance λ₁ + λ₂ stays invariant under any orthogonal rotation!', ink, 12)
  )
}

function ch08SvdLowrank() {
  const rect = (x: number, y: number, w: number, h: number, label: string, sub: string, bg: string, col: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${bg}" stroke="${col}" stroke-width="1.8"/>` +
    txt(x + w / 2, y + h / 2, label, col, 14) +
    txt(x + w / 2, y + h + 16, sub, muted, 11)
  return svg(620, 236, 'Truncated rank-k SVD approximates N-by-D matrix X as U_k (N-by-k) times Sigma_k (k-by-k) times V_k^T (k-by-D), with squared Frobenius error equal to sum of dropped sigma_j^2.',
    txt(310, 22, 'Truncated Rank-k SVD (Eckart–Young Optimal Low-Rank Approximation)', ink, 14) +
    rect(34, 58, 108, 108, 'X', 'N × D', '#f8fafc', ink) +
    txt(166, 118, '≈', ink, 22) +
    rect(192, 58, 52, 108, 'Uₖ', 'N × k', '#eff6ff', blue) +
    txt(258, 118, '·', ink, 20) +
    rect(272, 86, 56, 52, 'Σₖ', 'k × k', '#fff7ed', orange) +
    txt(342, 118, '·', ink, 20) +
    rect(356, 86, 118, 52, 'Vₖᵀ', 'k × D', '#ecfdf5', green) +
    txt(540, 96, 'Dropped', red, 12) +
    txt(540, 114, 'σₖ₊₁, …, σᵣ', red, 12) +
    txt(540, 134, 'Error² = Σ σⱼ²', red, 11) +
    txt(310, 214, 'Best rank-k Frobenius approximation: ||X − Xₖ||²_F = Σ_{j > k} σⱼ²', blue, 12)
  )
}

// =========================================================================
// CH09: CLUSTERING & EM
// =========================================================================
function ch09KmeansVoronoi() {
  const left = (() => {
    const cx = 148
    return txt(cx, 24, 'Step 1 (Assign): Nearest Centroid', ink, 13) +
      path('M148 44V210', muted, 1.8, 'none', 'stroke-dasharray="5 4"') +
      `<circle cx="72" cy="96" r="5" fill="${blue}"/><circle cx="104" cy="148" r="5" fill="${blue}"/><circle cx="84" cy="172" r="5" fill="${blue}"/>` +
      `<circle cx="212" cy="88" r="5" fill="${red}"/><circle cx="236" cy="134" r="5" fill="${red}"/><circle cx="192" cy="166" r="5" fill="${red}"/>` +
      `<rect x="86" y="128" width="12" height="12" rx="2" fill="none" stroke="${blue}" stroke-width="2.4"/>` +
      `<rect x="208" y="124" width="12" height="12" rx="2" fill="none" stroke="${red}" stroke-width="2.4"/>` +
      txt(92, 118, 'μ₁', blue, 12) + txt(214, 114, 'μ₂', red, 12) +
      txt(cx, 236, 'Hard Voronoi partition rᵢₖ ∈ {0, 1}', blue, 12)
  })()
  const right = (() => {
    const cx = 456
    return txt(cx, 24, 'Step 2 (Update): Recompute Means', ink, 13) +
      `<circle cx="380" cy="96" r="5" fill="${blue}"/><circle cx="412" cy="148" r="5" fill="${blue}"/><circle cx="392" cy="172" r="5" fill="${blue}"/>` +
      `<circle cx="520" cy="88" r="5" fill="${red}"/><circle cx="544" cy="134" r="5" fill="${red}"/><circle cx="500" cy="166" r="5" fill="${red}"/>` +
      path('M392 140L396 138', blue, 2) +
      `<rect x="389" y="132" width="12" height="12" rx="2" fill="${blue}"/>` +
      `<rect x="515" y="123" width="12" height="12" rx="2" fill="${red}"/>` +
      txt(395, 122, 'μ₁ new', blue, 12) + txt(521, 113, 'μ₂ new', red, 12) +
      txt(cx, 236, 'Objective J decreases monotonically!', green, 12)
  })()
  return svg(600, 252, 'K-Means alternates between hard nearest-centroid assignment and moving each centroid to its cluster mean, monotonically reducing J.',
    left + path('M300 18V242', grid, 1) + right
  )
}

function ch09GmmEm() {
  const ox = 64, oy = 198, pw = 474, ph = 136
  const sx = (x: number) => ox + ((x + 3) / 10) * pw
  const sy = (y: number) => oy - (y / 0.45) * ph
  const gauss = (x: number, mu: number, s: number) => (1 / (s * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((x - mu) / s) ** 2)
  const curve = (fn: (x: number) => number, col: string, dash = '', w = 2.2) => {
    const a: string[] = []
    for (let i = 0; i <= 80; i++) {
      const x = -3 + (i / 80) * 10
      a.push(`${sx(x).toFixed(1)},${sy(fn(x)).toFixed(1)}`)
    }
    return `<path d="M${a.join(' L')}" fill="none" stroke="${col}" stroke-width="${w}" ${dash}/>`
  }
  const c1 = (x: number) => 0.5 * gauss(x, 0, 1)
  const c2 = (x: number) => 0.5 * gauss(x, 3.2, 1.2)
  const mix = (x: number) => c1(x) + c2(x)
  const xq = 1.6
  const g1 = c1(xq) / mix(xq)
  const g2 = c2(xq) / mix(xq)
  return svg(600, 252, '1D two-component Gaussian mixture showing component densities and soft EM responsibilities gamma_i1 and gamma_i2 at an overlap point x_i.',
    txt(300, 22, 'GMM & EM: Soft Responsibilities γᵢₖ = πₖ N(xᵢ|μₖ,Σₖ) / Σⱼ πⱼ N(xᵢ|μⱼ,Σⱼ)', ink, 13) +
    path(`M${ox} ${oy}H${ox + pw}`, ink, 1.4) +
    curve(c1, blue, 'stroke-dasharray="5 3"') +
    curve(c2, red, 'stroke-dasharray="5 3"') +
    curve(mix, ink, '', 2.6) +
    path(`M${sx(xq)} ${oy}V${sy(mix(xq))}`, violet, 2) +
    `<circle cx="${sx(xq)}" cy="${oy}" r="4.5" fill="${violet}"/>` +
    txt(sx(0), sy(0.24), 'π₁ N(μ₁, σ₁²)', blue, 12) +
    txt(sx(3.6), sy(0.21), 'π₂ N(μ₂, σ₂²)', red, 12) +
    txt(sx(xq), oy + 19, 'xᵢ (overlap)', violet, 12) +
    txt(sx(xq) + 12, sy(0.32), `E-step: soft γᵢ₁ ≈ ${g1.toFixed(2)}, γᵢ₂ ≈ ${g2.toFixed(2)}`, violet, 12, 'start') +
    txt(300, 242, 'As σ → 0 (shared isotropic), soft γᵢₖ sharpens into hard K-Means rᵢₖ ∈ {0, 1}!', ink, 12)
  )
}

export const FIGURES_TEACH: Record<string, string> = {
  'fig-teach-ch02-beta-update': ch02BetaUpdate(),
  'fig-teach-ch02-shifted-exp': ch02ShiftedExp(),
  'fig-teach-ch03-l1-l2-contours': ch03L1L2Contours(),
  'fig-teach-ch03-bias-variance': ch03BiasVariance(),
  'fig-teach-ch04-hyperplane-geom': ch04HyperplaneGeom(),
  'fig-teach-ch04-lda-qda': ch04LdaQda(),
  'fig-teach-ch05-convex-chord': ch05ConvexChord(),
  'fig-teach-ch05-gd-stepsize': ch05GdStepsize(),
  'fig-teach-ch06-residual-dag': ch06ResidualDag(),
  'fig-teach-ch06-activations': ch06Activations(),
  'fig-teach-ch07-svm-margin': ch07SvmMargin(),
  'fig-teach-ch07-kernel-lift': ch07KernelLift(),
  'fig-teach-ch08-pca-proj': ch08PcaProj(),
  'fig-teach-ch08-svd-lowrank': ch08SvdLowrank(),
  'fig-teach-ch09-kmeans-voronoi': ch09KmeansVoronoi(),
  'fig-teach-ch09-gmm-em': ch09GmmEm(),
}
