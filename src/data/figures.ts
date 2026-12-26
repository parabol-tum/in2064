import { url } from "../lib/paths";
import { FIGURES_CH01 } from "./figures_ch01";
import { FIGURES_CH04_05 } from "./figures_ch04_05";
import { FIGURES_CH06_07 } from "./figures_ch06_07";
import { FIGURES_CH08_09 } from "./figures_ch08_09";
import { FIGURES_TEACH } from "./figures_teach";

function sheetPlot(name: string, alt: string, width = 420) {
  const src = url(`/assets/exercises/${name}.png`);
  return `<a href="${src}" target="_blank" rel="noopener" style="display:block;width:100%;max-width:${width}px;margin:auto">
    <img loading="lazy" src="${src}" alt="${alt}" style="display:block;width:100%;height:auto" />
  </a>`;
}

export const EXAM_FIGURES: Record<string, string> = {
  "fig-ex05-classes": sheetPlot("classes", "Crosses and circles on four alternating arcs of the unit circle", 310),
  "fig-ex06-region": sheetPlot("region", "Shaded square with triangular extensions on each side"),
  "fig-ex09-margin": sheetPlot("margin", "Crosses above and to the left of a cloud of dots, with three isolated crosses near the dots"),
  "fig-ex11-graph": `<div style="width:100%">
    ${sheetPlot("points", "Thirteen observations plotted in the plane", 340)}
    ${sheetPlot("graphs", "Eight candidate similarity matrices, a through h. Open for full resolution.", 780)}
  </div>`,
  "fig-ex12-grid": sheetPlot("grid", "Two rows of seven points. The fourth and fifth points of the upper row are circled."),
  "fig-ex02-stump": '<svg viewBox="-14 -6 144 142" class="exam-fig-svg" role="img" aria-label="Two classes separated by a diagonal"><rect width="120" height="120" stroke="#64748b" stroke-width=".6" fill="white"/><path d="M0 120L120 0" stroke="#475569" stroke-width=".65" stroke-dasharray="3 2"/><path fill="#2563eb" d="M51.3 36.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M6.2 81.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M26.3 76.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M49.1 56.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M51.5 40.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M28.3 19.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M9.1 41.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M51.3 53.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M21.3 92.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M92.7 9.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M40.1 39.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M24.5 19.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M16.8 68.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M80.4 24.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M8.1 33.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M36.5 28.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M17.3 65.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M8.3 40.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M29.0 85.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M69.9 38.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M17.2 69.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M11.6 56.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M21.2 26.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M35.3 17.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M52.5 9.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M18.6 11.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M54.8 51.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M6.5 47.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M41.5 57.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M7.9 13.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M80.9 6.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M13.3 32.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M87.7 14.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M9.2 87.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M65.9 23.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M19.6 84.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M69.5 9.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M12.6 101.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M11.0 102.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M30.6 37.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M13.9 9.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M33.4 33.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M27.3 51.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M32.1 60.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M73.2 24.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M13.7 61.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M40.5 7.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M65.7 33.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M13.3 74.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M34.3 27.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M27.1 45.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M62.9 14.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M85.6 30.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M104.3 13.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M7.7 88.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M72.9 11.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M48.3 61.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M48.9 10.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M20.8 59.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M8.5 11.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M25.2 78.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M20.3 26.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M43.4 12.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M69.1 19.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M97.5 16.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M55.9 55.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M59.2 49.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M7.8 50.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M53.1 26.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M40.2 17.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M12.0 68.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M79.6 14.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M6.2 8.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M46.9 8.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M71.6 24.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M68.3 46.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M37.0 50.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M87.3 21.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M47.5 69.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M27.6 68.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M43.3 28.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M101.3 16.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M33.4 21.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M63.2 27.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M68.1 35.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M62.3 30.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M93.9 19.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M23.6 63.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M27.0 60.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M33.0 22.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M51.1 47.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M22.7 47.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M65.0 43.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M21.8 33.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M30.2 58.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M41.2 19.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M99.9 11.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M95.5 21.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M16.8 43.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M90.8 7.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M23.5 33.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M9.4 74.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M53.9 51.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M12.3 59.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M29.1 27.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M70.3 23.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M47.4 33.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M61.4 55.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M9.7 37.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M56.4 11.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M30.1 85.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M15.0 67.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M17.9 45.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M8.1 107.0m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M9.2 32.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M48.9 33.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M92.2 15.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M26.4 46.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M104.1 7.2m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M19.1 26.4m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M22.0 85.7m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M53.0 58.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M83.7 17.9m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M9.1 57.8m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M41.4 21.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M66.6 39.6m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M55.1 46.3m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M62.1 15.1m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0M46.3 13.5m-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0"/><path fill="#e11d48" d="M22.0 104.3m-1.3 -1.3h2.6v2.6h-2.6zM15.4 110.0m-1.3 -1.3h2.6v2.6h-2.6zM109.7 56.6m-1.3 -1.3h2.6v2.6h-2.6zM81.0 80.1m-1.3 -1.3h2.6v2.6h-2.6zM113.1 33.3m-1.3 -1.3h2.6v2.6h-2.6zM104.4 82.5m-1.3 -1.3h2.6v2.6h-2.6zM37.3 100.2m-1.3 -1.3h2.6v2.6h-2.6zM59.3 108.5m-1.3 -1.3h2.6v2.6h-2.6zM68.2 98.4m-1.3 -1.3h2.6v2.6h-2.6zM81.2 69.5m-1.3 -1.3h2.6v2.6h-2.6zM77.9 58.6m-1.3 -1.3h2.6v2.6h-2.6zM108.3 50.8m-1.3 -1.3h2.6v2.6h-2.6zM103.8 99.4m-1.3 -1.3h2.6v2.6h-2.6zM49.2 96.4m-1.3 -1.3h2.6v2.6h-2.6zM106.5 76.6m-1.3 -1.3h2.6v2.6h-2.6zM87.3 35.7m-1.3 -1.3h2.6v2.6h-2.6zM101.7 46.8m-1.3 -1.3h2.6v2.6h-2.6zM87.4 76.5m-1.3 -1.3h2.6v2.6h-2.6zM77.9 47.0m-1.3 -1.3h2.6v2.6h-2.6zM50.3 88.6m-1.3 -1.3h2.6v2.6h-2.6zM103.8 52.2m-1.3 -1.3h2.6v2.6h-2.6zM102.0 75.6m-1.3 -1.3h2.6v2.6h-2.6zM104.4 46.8m-1.3 -1.3h2.6v2.6h-2.6zM24.8 99.4m-1.3 -1.3h2.6v2.6h-2.6zM107.0 38.9m-1.3 -1.3h2.6v2.6h-2.6zM83.1 100.8m-1.3 -1.3h2.6v2.6h-2.6zM99.2 56.0m-1.3 -1.3h2.6v2.6h-2.6zM66.8 112.2m-1.3 -1.3h2.6v2.6h-2.6zM92.7 89.0m-1.3 -1.3h2.6v2.6h-2.6zM93.4 72.3m-1.3 -1.3h2.6v2.6h-2.6zM99.5 33.5m-1.3 -1.3h2.6v2.6h-2.6zM66.3 99.5m-1.3 -1.3h2.6v2.6h-2.6zM66.7 112.9m-1.3 -1.3h2.6v2.6h-2.6zM67.6 92.3m-1.3 -1.3h2.6v2.6h-2.6zM111.1 22.7m-1.3 -1.3h2.6v2.6h-2.6zM23.1 112.2m-1.3 -1.3h2.6v2.6h-2.6zM71.7 52.7m-1.3 -1.3h2.6v2.6h-2.6zM68.9 73.1m-1.3 -1.3h2.6v2.6h-2.6zM78.5 85.6m-1.3 -1.3h2.6v2.6h-2.6zM74.3 91.5m-1.3 -1.3h2.6v2.6h-2.6zM87.6 107.0m-1.3 -1.3h2.6v2.6h-2.6zM34.6 107.1m-1.3 -1.3h2.6v2.6h-2.6zM108.9 54.0m-1.3 -1.3h2.6v2.6h-2.6zM105.2 44.9m-1.3 -1.3h2.6v2.6h-2.6zM71.5 54.8m-1.3 -1.3h2.6v2.6h-2.6zM25.0 100.6m-1.3 -1.3h2.6v2.6h-2.6zM95.6 112.6m-1.3 -1.3h2.6v2.6h-2.6zM92.5 83.3m-1.3 -1.3h2.6v2.6h-2.6zM68.6 94.3m-1.3 -1.3h2.6v2.6h-2.6zM91.4 48.1m-1.3 -1.3h2.6v2.6h-2.6zM87.8 38.8m-1.3 -1.3h2.6v2.6h-2.6zM99.6 79.3m-1.3 -1.3h2.6v2.6h-2.6zM78.7 65.5m-1.3 -1.3h2.6v2.6h-2.6zM49.6 79.9m-1.3 -1.3h2.6v2.6h-2.6zM73.4 67.7m-1.3 -1.3h2.6v2.6h-2.6zM111.5 40.9m-1.3 -1.3h2.6v2.6h-2.6zM77.8 85.0m-1.3 -1.3h2.6v2.6h-2.6zM67.7 63.9m-1.3 -1.3h2.6v2.6h-2.6zM43.2 106.9m-1.3 -1.3h2.6v2.6h-2.6zM47.0 105.6m-1.3 -1.3h2.6v2.6h-2.6zM112.4 94.6m-1.3 -1.3h2.6v2.6h-2.6zM80.6 52.7m-1.3 -1.3h2.6v2.6h-2.6zM43.5 89.9m-1.3 -1.3h2.6v2.6h-2.6zM70.2 80.5m-1.3 -1.3h2.6v2.6h-2.6zM34.0 102.2m-1.3 -1.3h2.6v2.6h-2.6zM84.9 91.7m-1.3 -1.3h2.6v2.6h-2.6zM31.4 103.2m-1.3 -1.3h2.6v2.6h-2.6zM61.9 62.6m-1.3 -1.3h2.6v2.6h-2.6zM91.1 111.8m-1.3 -1.3h2.6v2.6h-2.6zM97.5 56.0m-1.3 -1.3h2.6v2.6h-2.6zM82.2 48.3m-1.3 -1.3h2.6v2.6h-2.6zM92.6 110.5m-1.3 -1.3h2.6v2.6h-2.6zM89.4 35.1m-1.3 -1.3h2.6v2.6h-2.6zM74.5 76.9m-1.3 -1.3h2.6v2.6h-2.6zM92.3 66.0m-1.3 -1.3h2.6v2.6h-2.6zM38.6 98.8m-1.3 -1.3h2.6v2.6h-2.6zM103.6 55.7m-1.3 -1.3h2.6v2.6h-2.6zM111.6 45.4m-1.3 -1.3h2.6v2.6h-2.6zM113.6 55.2m-1.3 -1.3h2.6v2.6h-2.6zM63.1 99.6m-1.3 -1.3h2.6v2.6h-2.6zM44.6 111.4m-1.3 -1.3h2.6v2.6h-2.6zM99.4 39.3m-1.3 -1.3h2.6v2.6h-2.6zM80.9 93.8m-1.3 -1.3h2.6v2.6h-2.6zM113.2 92.2m-1.3 -1.3h2.6v2.6h-2.6zM87.3 64.8m-1.3 -1.3h2.6v2.6h-2.6zM38.3 111.3m-1.3 -1.3h2.6v2.6h-2.6zM109.9 27.3m-1.3 -1.3h2.6v2.6h-2.6zM93.0 38.9m-1.3 -1.3h2.6v2.6h-2.6zM89.0 77.2m-1.3 -1.3h2.6v2.6h-2.6zM97.6 67.9m-1.3 -1.3h2.6v2.6h-2.6zM95.3 46.5m-1.3 -1.3h2.6v2.6h-2.6zM21.7 105.8m-1.3 -1.3h2.6v2.6h-2.6zM55.7 102.0m-1.3 -1.3h2.6v2.6h-2.6zM93.0 70.7m-1.3 -1.3h2.6v2.6h-2.6zM104.0 110.2m-1.3 -1.3h2.6v2.6h-2.6zM89.8 100.7m-1.3 -1.3h2.6v2.6h-2.6zM73.0 113.1m-1.3 -1.3h2.6v2.6h-2.6zM64.4 113.9m-1.3 -1.3h2.6v2.6h-2.6zM109.0 16.3m-1.3 -1.3h2.6v2.6h-2.6zM104.5 70.9m-1.3 -1.3h2.6v2.6h-2.6zM33.2 95.5m-1.3 -1.3h2.6v2.6h-2.6zM94.7 80.7m-1.3 -1.3h2.6v2.6h-2.6zM112.4 85.4m-1.3 -1.3h2.6v2.6h-2.6zM63.9 80.2m-1.3 -1.3h2.6v2.6h-2.6zM104.6 74.6m-1.3 -1.3h2.6v2.6h-2.6zM107.7 110.9m-1.3 -1.3h2.6v2.6h-2.6zM37.5 113.2m-1.3 -1.3h2.6v2.6h-2.6zM68.5 80.6m-1.3 -1.3h2.6v2.6h-2.6zM52.3 87.5m-1.3 -1.3h2.6v2.6h-2.6zM107.5 22.9m-1.3 -1.3h2.6v2.6h-2.6zM105.7 89.6m-1.3 -1.3h2.6v2.6h-2.6z"/><g fill="currentColor" font-size="6"><text x="-9" y="5">1</text><text x="-9" y="62">x₂</text><text x="-6" y="126">0</text><text x="58" y="130">x₁</text><text x="118" y="128">1</text></g></svg>',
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
  <g fill="#2563eb" stroke="white">
    <circle cx="78" cy="50" r="6"/><circle cx="78" cy="84" r="6"/>
    <circle cx="198" cy="50" r="6"/><circle cx="238" cy="84" r="6"/>
  </g>
  <g fill="#e11d48">
    <rect x="73" y="147" width="10" height="10"/><rect x="153" y="147" width="10" height="10"/>
    <rect x="193" y="147" width="10" height="10"/><rect x="233" y="147" width="10" height="10"/>
  </g>
  <!-- Query point (4,4) -->
  <circle cx="198" cy="84" r="7" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>
  <text x="141" y="81" font-size="10.5" font-weight="700" fill="#0f172a">Test (4,4)</text>
  <!-- Axis labels -->
  <g font-size="10" fill="#64748b" font-family="monospace">
    <text x="38" y="234" text-anchor="middle">0</text><text x="118" y="234" text-anchor="middle">2</text>
    <text x="198" y="234" text-anchor="middle">4</text><text x="278" y="234" text-anchor="middle">6</text>
    <text x="26" y="223" text-anchor="end">0</text><text x="26" y="155" text-anchor="end">2</text>
    <text x="26" y="87" text-anchor="end">4</text><text x="26" y="21" text-anchor="end">6</text>
  </g>
  <text x="158" y="250" text-anchor="middle" font-size="10.5" fill="#334155">Blue ● Class 0 · Red ■ Class 1</text>
</svg>`,

  "fig-e24-plots": `
<svg viewBox="0 0 420 210" class="exam-fig-svg" role="img" aria-label="Exam 2024 Problem 1: Three 1D points and four candidate regressor plots">
  <rect x="44" y="16" width="346" height="154" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2" rx="6"/>
  <!-- Axes x in [-1.5, 1.5], y in [-2.5, 1.5] -->
  <line x1="44" y1="74" x2="390" y2="74" stroke="#cbd5e1" stroke-width="1"/>
  <line x1="217" y1="16" x2="217" y2="170" stroke="#cbd5e1" stroke-width="1"/>
  <!-- Plot 3: constant global mean y = -1/3 (px y = 87) -->
  <line x1="56" y1="87" x2="378" y2="87" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>
  <polyline points="56,55 217,55 217,112 378,112" fill="none" stroke="#e11d48" stroke-width="2.2"/>
  <polyline points="56,36 159,36 159,74 275,74 275,150 378,150" fill="none" stroke="#2563eb" stroke-width="2.4"/>
  <polyline points="56,51 279,51 279,146 378,146" fill="none" stroke="#059669" stroke-width="2.4" stroke-dasharray="2 3"/>
  <path d="M95 30l12 12m0 -12l-12 12M211 68l12 12m0 -12l-12 12M327 144l12 12m0 -12l-12 12" stroke="#0f172a" stroke-width="2.6"/>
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
  ...FIGURES_CH01,
  ...FIGURES_CH04_05,
  ...FIGURES_CH06_07,
  ...FIGURES_CH08_09,
  ...FIGURES_TEACH,
};
