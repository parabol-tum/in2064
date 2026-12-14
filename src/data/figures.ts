// Crisp, exam-faithful SVG diagrams for Module 1 (kNN & Decision Trees)

export const EXAM_FIGURES: Record<string, string> = {
  "fig-r26-knn": `
<svg viewBox="0 0 320 260" class="exam-fig-svg" role="img" aria-label="Retake 2026 Problem 1 Weighted k-NN 2D grid">
  <rect x="38" y="16" width="240" height="204" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" rx="6"/>
  <!-- Grid 0..6 -->
  <g stroke="#e2e8f0" stroke-width="1">
    <line x1="78" y1="16" x2="78" y2="220"/><line x1="118" y1="16" x2="118" y2="220"/>
    <line x1="158" y1="16" x2="158" y2="220"/><line x1="198" y1="16" x2="198" y2="220"/>
    <line x1="238" y1="16" x2="238" y2="220"/>
    <line x1="38" y1="50" x2="278" y2="50"/><line x1="38" y1="84" x2="278" y2="84"/>
    <line x1="38" y1="118" x2="278" y2="118"/><line x1="38" y1="152" x2="278" y2="152"/>
    <line x1="38" y1="186" x2="278" y2="186"/>
  </g>
  <!-- L1 diamond (r=1) & Linf square (r=1) around (4,4) at px (198, 84) -->
  <rect x="158" y="50" width="80" height="68" fill="rgba(109,40,217,0.06)" stroke="#6d28d9" stroke-width="1.4" stroke-dasharray="4 3"/>
  <polygon points="198,50 238,84 198,118 158,84" fill="rgba(37,99,235,0.08)" stroke="#2563eb" stroke-width="1.4" stroke-dasharray="3 2"/>
  <!-- Class 0 (blue circles) at (3,4) and (4,3) and (2,2) -->
  <circle cx="158" cy="84" r="6" fill="#2563eb" stroke="#fff" stroke-width="1.8"/>
  <circle cx="198" cy="118" r="6" fill="#2563eb" stroke="#fff" stroke-width="1.8"/>
  <circle cx="118" cy="152" r="5.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>
  <!-- Class 1 (rose squares) at (5,5), (5,3), (3,5) -->
  <rect x="232.5" y="44.5" width="11" height="11" rx="2" fill="#e11d48" stroke="#fff" stroke-width="1.8"/>
  <rect x="232.5" y="112.5" width="11" height="11" rx="2" fill="#e11d48" stroke="#fff" stroke-width="1.8"/>
  <rect x="152.5" y="44.5" width="11" height="11" rx="2" fill="#e11d48" stroke="#fff" stroke-width="1.8"/>
  <!-- Query point (4,4) -->
  <circle cx="198" cy="84" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>
  <text x="208" y="79" font-size="10.5" font-weight="700" fill="#0f172a">Test (4,4)</text>
  <!-- Axis labels -->
  <g font-size="10" fill="#64748b" font-family="monospace">
    <text x="38" y="234" text-anchor="middle">0</text><text x="118" y="234" text-anchor="middle">2</text>
    <text x="198" y="234" text-anchor="middle">4</text><text x="278" y="234" text-anchor="middle">6</text>
    <text x="26" y="223" text-anchor="end">0</text><text x="26" y="155" text-anchor="end">2</text>
    <text x="26" y="87" text-anchor="end">4</text><text x="26" y="21" text-anchor="end">6</text>
  </g>
  <text x="158" y="250" text-anchor="middle" font-size="10.5" fill="#334155">Blue ● Class 0 · Red ■ Class 1 · Dashed: L₁ diamond vs L∞ square (r=1)</text>
</svg>`,

  "fig-e24-plots": `
<svg viewBox="0 0 420 210" class="exam-fig-svg" role="img" aria-label="Exam 2024 Problem 1: Three 1D points and four candidate regressor plots">
  <rect x="44" y="16" width="346" height="154" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" rx="6"/>
  <!-- Axes x in [-1.5, 1.5], y in [-2.5, 1.5] -->
  <line x1="44" y1="74" x2="390" y2="74" stroke="#cbd5e1" stroke-width="1"/>
  <line x1="217" y1="16" x2="217" y2="170" stroke="#cbd5e1" stroke-width="1"/>
  <!-- Plot 3: constant global mean y = -1/3 (px y = 87) -->
  <line x1="56" y1="87" x2="378" y2="87" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>
  <!-- Plot 4: 1-split DT at x=0.5 -> left mean -1 (y=112), right +1 (y=36) -->
  <polyline points="56,112 275,112 275,36 378,36" fill="none" stroke="#059669" stroke-width="2.4" stroke-dasharray="2 3"/>
  <!-- Plot 1: 2-NN (average of 2 closest) -> x<0: avg(-2,0)=-1 (y=112); x>0: avg(0,1)=0.5 (y=55) -->
  <polyline points="56,112 217,112 217,55 378,55" fill="none" stroke="#e11d48" stroke-width="2.2"/>
  <!-- Plot 2: 1-NN / depth-2 DT -> x<-0.5: -2 (y=150); [-0.5,0.5]: 0 (y=74); x>0.5: 1 (y=36) -->
  <polyline points="56,150 159,150 159,74 275,74 275,36 378,36" fill="none" stroke="#2563eb" stroke-width="2.4"/>
  <!-- Three training points X: (-1,-2), (0,0), (1,1) -->
  <g stroke="#0f172a" stroke-width="2.6">
    <line x1="95" y1="144" x2="107" y2="156"/><line x1="107" y1="144" x2="95" y2="156"/>
    <line x1="211" y1="68" x2="223" y2="80"/><line x1="223" y1="68" x2="211" y2="80"/>
    <line x1="327" y1="30" x2="339" y2="42"/><line x1="339" y1="30" x2="327" y2="42"/>
  </g>
  <g font-size="9.5" fill="#475569" font-family="monospace">
    <text x="101" y="184" text-anchor="middle">-1</text><text x="217" y="184" text-anchor="middle">0</text><text x="333" y="184" text-anchor="middle">+1</text>
    <text x="36" y="153" text-anchor="end">-2</text><text x="36" y="115" text-anchor="end">-1</text>
    <text x="36" y="77" text-anchor="end">0</text><text x="36" y="39" text-anchor="end">+1</text>
  </g>
  <g font-size="10" font-weight="600">
    <text x="54" y="203" fill="#e11d48">━ Plot 1</text>
    <text x="132" y="203" fill="#2563eb">━ Plot 2</text>
    <text x="210" y="203" fill="#64748b">╌ Plot 3</text>
    <text x="290" y="203" fill="#059669">┈ Plot 4</text>
  </g>
</svg>`,

  "fig-r23-pruning": `
<svg viewBox="0 0 400 205" class="exam-fig-svg" role="img" aria-label="Retake 2023 Problem 1 Reduced Error Pruning Decision Tree">
  <!-- Edges -->
  <g stroke="#64748b" stroke-width="1.6">
    <line x1="200" y1="36" x2="105" y2="90"/>
    <line x1="200" y1="36" x2="295" y2="90"/>
    <line x1="105" y1="112" x2="55" y2="162"/>
    <line x1="105" y1="112" x2="155" y2="162"/>
    <line x1="295" y1="112" x2="245" y2="162"/>
    <line x1="295" y1="112" x2="345" y2="162"/>
  </g>
  <!-- Edge labels -->
  <g font-size="9.5" fill="#475569" font-weight="600">
    <text x="138" y="58">True</text><text x="250" y="58">False</text>
    <text x="64" y="136">True</text><text x="132" y="136">False</text>
    <text x="254" y="136">True</text><text x="322" y="136">False</text>
  </g>
  <!-- Internal Nodes -->
  <g>
    <rect x="148" y="14" width="104" height="28" rx="7" fill="#eaf2fb" stroke="#3070b3" stroke-width="1.6"/>
    <text x="200" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4e89">(1) x₁ &gt; 0.5</text>
    <rect x="53" y="86" width="104" height="28" rx="7" fill="#eaf2fb" stroke="#3070b3" stroke-width="1.6"/>
    <text x="105" y="104" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4e89">(2) x₂ &gt; 1.5</text>
    <rect x="243" y="86" width="104" height="28" rx="7" fill="#eaf2fb" stroke="#3070b3" stroke-width="1.6"/>
    <text x="295" y="104" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4e89">(3) x₁ &gt; 0.1</text>
  </g>
  <!-- Leaves -->
  <g font-size="9.5" font-family="monospace" text-anchor="middle">
    <rect x="12" y="158" width="86" height="34" rx="6" fill="#fff" stroke="#94a3b8"/>
    <text x="55" y="172" font-weight="700" fill="#0f172a">L1</text>
    <text x="55" y="185" fill="#334155">C0=9, C1=12</text>

    <rect x="112" y="158" width="86" height="34" rx="6" fill="#fff" stroke="#94a3b8"/>
    <text x="155" y="172" font-weight="700" fill="#0f172a">L2</text>
    <text x="155" y="185" fill="#334155">C0=7, C1=6</text>

    <rect x="202" y="158" width="86" height="34" rx="6" fill="#fff" stroke="#94a3b8"/>
    <text x="245" y="172" font-weight="700" fill="#0f172a">L3</text>
    <text x="245" y="185" fill="#334155">C0=8, C1=9</text>

    <rect x="302" y="158" width="86" height="34" rx="6" fill="#fff" stroke="#94a3b8"/>
    <text x="345" y="172" font-weight="700" fill="#0f172a">L4</text>
    <text x="345" y="185" fill="#334155">C0=10, C1=8</text>
  </g>
</svg>`,

  "fig-r22-gini": `
<svg viewBox="0 0 320 220" class="exam-fig-svg" role="img" aria-label="Retake 2022 Problem 1 Gini split at x1 <= 0">
  <rect x="34" y="14" width="256" height="170" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" rx="6"/>
  <!-- Left region x1 <= 0 (blue tint), right region x1 > 0 (rose tint) -->
  <rect x="34" y="14" width="128" height="170" fill="rgba(37,99,235,0.08)"/>
  <rect x="162" y="14" width="128" height="170" fill="rgba(225,29,72,0.08)"/>
  <line x1="162" y1="14" x2="162" y2="184" stroke="#0f172a" stroke-width="2" stroke-dasharray="5 3"/>
  <!-- Left (6 pts: 4 Class 0, 2 Class 1) -->
  <circle cx="72" cy="54" r="5.5" fill="#2563eb"/><circle cx="96" cy="96" r="5.5" fill="#2563eb"/>
  <circle cx="122" cy="140" r="5.5" fill="#2563eb"/><circle cx="76" cy="152" r="5.5" fill="#2563eb"/>
  <rect x="132" y="48" width="10" height="10" rx="2" fill="#e11d48"/>
  <rect x="136" y="102" width="10" height="10" rx="2" fill="#e11d48"/>
  <!-- Right (4 pts: 0 Class 0, 4 Class 1) -->
  <rect x="192" y="42" width="10" height="10" rx="2" fill="#e11d48"/>
  <rect x="224" y="82" width="10" height="10" rx="2" fill="#e11d48"/>
  <rect x="254" y="124" width="10" height="10" rx="2" fill="#e11d48"/>
  <rect x="206" y="144" width="10" height="10" rx="2" fill="#e11d48"/>
  <text x="162" y="202" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">Split: x₁ ≤ 0 · Left (4 Class 0, 2 Class 1) | Right (0 Class 0, 4 Class 1)</text>
</svg>`,

  "fig-e25-dt": `
<svg viewBox="0 0 320 220" class="exam-fig-svg" role="img" aria-label="Exam 2025 Problem 1 Root split with misclassification error">
  <rect x="34" y="14" width="256" height="170" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" rx="6"/>
  <rect x="34" y="14" width="128" height="170" fill="rgba(37,99,235,0.08)"/>
  <rect x="162" y="14" width="128" height="170" fill="rgba(225,29,72,0.08)"/>
  <line x1="162" y1="14" x2="162" y2="184" stroke="#0f172a" stroke-width="2" stroke-dasharray="5 3"/>
  <!-- Left: 4 Class 0, 1 Class 1 (5 pts) -->
  <circle cx="64" cy="48" r="5.5" fill="#2563eb"/><circle cx="88" cy="86" r="5.5" fill="#2563eb"/>
  <circle cx="114" cy="122" r="5.5" fill="#2563eb"/><circle cx="72" cy="154" r="5.5" fill="#2563eb"/>
  <rect x="130" y="64" width="10" height="10" rx="2" fill="#e11d48"/>
  <!-- Right: 1 Class 0, 4 Class 1 (5 pts) -->
  <circle cx="186" cy="138" r="5.5" fill="#2563eb"/>
  <rect x="206" y="42" width="10" height="10" rx="2" fill="#e11d48"/>
  <rect x="242" y="72" width="10" height="10" rx="2" fill="#e11d48"/>
  <rect x="228" y="114" width="10" height="10" rx="2" fill="#e11d48"/>
  <rect x="256" y="148" width="10" height="10" rx="2" fill="#e11d48"/>
  <text x="162" y="202" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">Root (5 C0, 5 C1) → Left (4 C0, 1 C1) | Right (1 C0, 4 C1)</text>
</svg>`,
};
