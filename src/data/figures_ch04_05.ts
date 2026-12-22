// Approximate ordinates digitized from the saved plot in exercise_solution_06_notebook.ipynb,
// cell 27. Index k records the training objective after pass 50*k.
const fullBatch = [
  0.7423, 0.94, 0.5144, 0.3865, 0.3683, 0.3528, 0.3402, 0.3295, 0.3203, 0.3124,
  0.3054, 0.2993, 0.2938, 0.2889, 0.2844, 0.2803, 0.2767, 0.2733, 0.2703, 0.2673,
  0.2647, 0.2622, 0.26, 0.2577, 0.2558, 0.2539, 0.2522, 0.2505, 0.249, 0.2474,
  0.2463, 0.2448, 0.2437, 0.2424, 0.2415, 0.2401, 0.2396, 0.2382, 0.2376, 0.2367,
  0.2356, 0.2352, 0.2343, 0.2334, 0.233, 0.2324, 0.2314, 0.2309, 0.2306, 0.23,
  0.2293, 0.2286, 0.2283, 0.2281, 0.2275, 0.2269, 0.2263, 0.2261, 0.2258, 0.2255,
  0.225, 0.2245, 0.2241, 0.2238, 0.2236, 0.2234, 0.2231, 0.2227, 0.2223, 0.2219,
  0.2216, 0.2216, 0.2211, 0.2222, 0.2208, 0.2207, 0.2204, 0.2201, 0.2197, 0.2196,
  0.2193, 0.2192, 0.219, 0.2189, 0.2188, 0.2187, 0.2183, 0.2186, 0.2174, 0.2179,
  0.2174, 0.2172, 0.2171, 0.217, 0.2169, 0.2168, 0.2167, 0.2166, 0.2165, 0.2164,
  0.2163, 0.2161, 0.2159, 0.2157, 0.2156, 0.2154, 0.2152, 0.215, 0.2149, 0.2148,
  0.2147, 0.2146, 0.2146, 0.2145, 0.2144, 0.2143, 0.2143, 0.2142, 0.2141, 0.2141,
  0.214, 0.2138, 0.2137, 0.2135, 0.2134, 0.2133, 0.2132, 0.2131, 0.213, 0.2129,
  0.2128, 0.2126, 0.2125, 0.2124, 0.2124, 0.2123, 0.2123, 0.2122, 0.2122, 0.2121,
  0.2121, 0.212, 0.212, 0.2119, 0.2118, 0.2118, 0.2117, 0.2117, 0.2116, 0.2115,
  0.2114, 0.2113, 0.2112, 0.2111, 0.2111, 0.211, 0.2108, 0.2108, 0.2107, 0.2106,
];
const miniBatch = [
  1.3423, 0.3214, 0.2865, 0.2563, 0.2585, 0.2413, 0.2291, 0.2276, 0.2227, 0.2241,
  0.2226, 0.2311, 0.2165, 0.217, 0.2148, 0.2183, 0.2129, 0.2339, 0.212, 0.2142,
  0.2109, 0.2166, 0.2098, 0.2091, 0.2094, 0.2119, 0.2104, 0.2075, 0.2079, 0.207,
  0.2064, 0.2096, 0.2169, 0.2069, 0.2136, 0.2075, 0.2052, 0.2102, 0.2045, 0.2248,
  0.2068, 0.218, 0.2034, 0.2054, 0.2077, 0.2082, 0.2024, 0.2043, 0.213, 0.2064,
  0.202, 0.2017, 0.2128, 0.2028, 0.2053, 0.2067, 0.2003, 0.2076, 0.2002, 0.2156,
  0.2005, 0.2001, 0.2025, 0.2122, 0.2051, 0.1988, 0.1985, 0.2027, 0.1998, 0.2038,
  0.208, 0.211, 0.1983, 0.2193, 0.1994, 0.1983, 0.1983, 0.2023, 0.1996, 0.2152,
  0.2021, 0.1967, 0.2038, 0.1969, 0.1983, 0.2103, 0.1966, 0.1965, 0.2224, 0.1968,
  0.2024, 0.1957, 0.1958, 0.1956, 0.2044, 0.1978, 0.1977, 0.1953, 0.1958, 0.1957,
  0.1984, 0.1949, 0.201, 0.1948, 0.1991, 0.2082, 0.2018, 0.1955, 0.1963, 0.1984,
  0.1943, 0.1992, 0.1953, 0.1986, 0.1941, 0.1938, 0.1943, 0.2035, 0.194, 0.1952,
  0.1935, 0.1933, 0.1955, 0.1931, 0.2004, 0.193, 0.1929, 0.1988, 0.1948, 0.1961,
  0.1933, 0.1939, 0.1927, 0.2051, 0.2, 0.1972, 0.1977, 0.1958, 0.1928, 0.192,
  0.1994, 0.1917, 0.192, 0.2029, 0.1916, 0.193, 0.1919, 0.1955, 0.1916, 0.1923,
  0.1912, 0.1918, 0.1949, 0.1953, 0.1985, 0.1929, 0.1915, 0.1929, 0.1912, 0.1955,
];

function lossPlot() {
  const x = (i: number) => 72 + i * 4;
  const y = (loss: number) => 360 - loss * 220;
  const points = (values: number[]) =>
    values.map((v, i) => `${x(i)},${y(v).toFixed(2)}`).join(" ");
  return `<svg viewBox="0 0 740 420" class="exam-fig-svg" role="img" aria-label="Training loss for full and mini-batches over 160 records. After early spikes the blue trace decreases smoothly and the orange trace fluctuates near 0.2.">
    <rect width="740" height="420" fill="#ffffff"/>
    <g fill="#334155" font-family="Arial, sans-serif" font-size="15" text-anchor="middle">
      ${[0, 20, 40, 60, 80, 100, 120, 140, 159].map(i => `
        <path d="M${x(i)} 52V360" stroke="#e2e8f0"/>
        <text x="${x(i)}" y="381">${i}</text>`).join("")}
      ${[0, .2, .4, .6, .8, 1, 1.2, 1.4].map(v => `
        <path d="M62 ${y(v)}H718" stroke="#e2e8f0"/>
        <text x="43" y="${y(v) + 5}">${v.toFixed(1)}</text>`).join("")}
      <path d="M62 52V360H718" fill="none" stroke="#334155" stroke-width="1.5"/>
      <text transform="translate(17 206) rotate(-90)">Training loss</text>
      <text x="390" y="407">Record index (one record every 50 passes)</text>
      <g text-anchor="start" font-weight="bold">
        <path d="M422 26h32" stroke="#2563eb" stroke-width="3"/>
        <text x="463" y="31">Full batch</text>
        <path d="M566 26h32" stroke="#ea580c" stroke-width="3"/>
        <text x="607" y="31">Mini-batch</text>
      </g>
    </g>
    <g fill="none" stroke-width="2" stroke-linejoin="round">
      <polyline points="${points(fullBatch)}" stroke="#2563eb"/>
      <polyline points="${points(miniBatch)}" stroke="#ea580c"/>
    </g>
  </svg>`;
}

function regionPlot(partition: boolean) {
  const description = partition
    ? "The four triangular arms S1 to S4 and central square S5 cover the shaded region."
    : "The convex hull joins the four tips. Midpoint M on the upper left edge lies outside S.";
  const ticks = Array.from({ length: 8 }, (_, i) => i);
  return `<svg viewBox="0 0 416 416" class="exam-fig-svg" role="img" aria-label="${description}">
    <rect width="416" height="416" fill="#ffffff"/>
    <g fill="#334155" font-family="Arial, sans-serif" font-size="14" text-anchor="middle">
      ${ticks.map(i => `
        <path d="M${40 + 48*i} 32V368M40 ${368 - 48*i}H376" stroke="#e2e8f0"/>
        <text x="${40 + 48*i}" y="389">${i}</text>
        <text x="23" y="${373 - 48*i}">${i}</text>`).join("")}
      <path d="M40 20V368H390M35 28L40 20L45 28M382 363L390 368L382 373" fill="none" stroke="#334155" stroke-width="1.8"/>
      <text x="397" y="389">x₁</text><text x="21" y="19">x₂</text>
      <g transform="translate(40 368) scale(48 -48)">
        <polygon points="1,3.5 2.5,4 2.5,4.5 3,4.5 3.5,6 4,4.5 4.5,4.5 4.5,4 6,3.5 4.5,3 4.5,2.5 4,2.5 3.5,1 3,2.5 2.5,2.5 2.5,3" fill="#cbd5e1" stroke="#334155" stroke-width=".04"/>
        <g fill="none" stroke="#e11d48" stroke-width=".055" stroke-linejoin="round">
          ${partition
            ? '<rect x="2.5" y="2.5" width="2" height="2"/>'
            : '<path d="M1 3.5L3.5 6L6 3.5L3.5 1Z"/>'}
        </g>
      </g>
      ${partition ? `
        <g font-weight="bold" font-size="16" fill="#9f1239">
          <text x="136" y="205">S₁</text><text x="208" y="134">S₂</text>
          <text x="280" y="205">S₃</text><text x="208" y="277">S₄</text>
          <text x="208" y="205">S₅</text>
        </g>` : `
        <text x="208" y="207" font-weight="bold" font-size="22">S</text>
        <g fill="#2563eb" font-weight="bold">
          <circle cx="148" cy="140" r="5"/>
          <text x="115" y="121">M</text>
          <path d="M122 124L144 138" stroke="#2563eb" stroke-width="1.5"/>
          <text x="74" y="205">A</text><text x="208" y="69">B</text>
        </g>`}
      <text x="208" y="410" font-weight="bold">${partition ? "(c) Union of convex sets" : "(b) Convex hull"}</text>
    </g>
  </svg>`;
}

export const FIGURES_CH04_05: Record<string, string> = {
  "fig-ex06-loss-traces": lossPlot(),
  "fig-ex06-convex-hull": regionPlot(false),
  "fig-ex06-partition": regionPlot(true),
};
