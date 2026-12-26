import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function normalizeZhSource(raw) {
  return String(raw).replace(/\r\n/g, "\n").trim().replace(/\s+/g, " ");
}

function zhKey(raw) {
  const s = normalizeZhSource(raw);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const p1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const p2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `z_${p1}${p2}`;
}

function isTranslatableText(raw) {
  const s = normalizeZhSource(raw);
  if (!s) return false;
  const plain = s
    .replace(/\$\$[\s\S]+?\$\$/g, " ")
    .replace(/\$[^$\n]+?\$/g, " ")
    .replace(/`[^`]+`/g, " ");
  return /[A-Za-z]{2,}/.test(plain);
}

function splitRichBlocks(md) {
  if (!md) return [];
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.trim().startsWith("$$")) {
      const trimmed = line.trim();
      if (trimmed !== "$$" && trimmed.endsWith("$$") && trimmed.length > 4) {
        i++;
        continue;
      }
      i++;
      while (i < lines.length && !lines[i].trim().endsWith("$$")) i++;
      if (i < lines.length) i++;
      continue;
    }
    const heading = line.match(/^(#{3,4})\s+(.+)/);
    if (heading) {
      blocks.push(heading[2]);
      i++;
      continue;
    }
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      i += 2;
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) i++;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        blocks.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        blocks.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      continue;
    }
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{3,4}\s+\S/.test(lines[i]) &&
      !lines[i].trim().startsWith("$$") &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1]))
    ) {
      para.push(lines[i]);
      i++;
    }
    if (para.length) blocks.push(para.join(" "));
  }
  return blocks;
}

const outDir = path.join(root, ".i18n-src");
fs.mkdirSync(outDir, { recursive: true });

function addToMap(map, text) {
  if (!text || !isTranslatableText(text)) return;
  const k = zhKey(text);
  if (!(k in map)) map[k] = normalizeZhSource(text);
}

// 1. Common bundle: formulas + atoms + roadmap
const common = {};
const formulas = JSON.parse(fs.readFileSync(path.join(root, "data/formulas.json"), "utf8"));
for (const f of formulas) {
  addToMap(common, f.title);
  addToMap(common, f.intuition);
  addToMap(common, f.watchOut);
}
const atoms = JSON.parse(fs.readFileSync(path.join(root, "data/atoms.json"), "utf8"));
for (const a of atoms) {
  addToMap(common, a.title);
  addToMap(common, a.trigger);
  addToMap(common, a.plainEnglish);
  addToMap(common, a.microExample);
}
const roadmap = JSON.parse(fs.readFileSync(path.join(root, "data/roadmap.json"), "utf8"));
for (const m of roadmap) {
  addToMap(common, m.title);
  addToMap(common, m.summary);
  for (const kp of m.keyPatterns || []) addToMap(common, kp);
  for (const cc of m.coreConcepts || []) {
    addToMap(common, cc.concept);
    addToMap(common, cc.whyItMatters);
  }
}
fs.writeFileSync(path.join(outDir, "en-common.json"), JSON.stringify(common, null, 2) + "\n", "utf8");
console.log("common:", Object.keys(common).length, "strings");

// 2. Per-chapter bundles
const chFiles = fs
  .readdirSync(path.join(root, "data"))
  .filter((f) => /^ch\d+.*\.json$/.test(f))
  .sort();

let total = Object.keys(common).length;
for (const cf of chFiles) {
  const ch = JSON.parse(fs.readFileSync(path.join(root, "data", cf), "utf8"));
  const map = {};
  addToMap(map, ch.title);
  addToMap(map, ch.lead);
  for (const sec of ch.sections) {
    addToMap(map, sec.title);
    addToMap(map, sec.keyIdea);
    for (const st of sec.steps || []) {
      addToMap(map, st.question);
      addToMap(map, st.bridge);
      for (const b of splitRichBlocks(st.body)) addToMap(map, b);
      for (const p of st.practice || []) {
        addToMap(map, p.part);
        addToMap(map, p.label);
        addToMap(map, p.styleHint);
      }
    }
    for (const b of splitRichBlocks(sec.prose)) addToMap(map, b);
    for (const c of sec.cards || []) {
      addToMap(map, c.title);
      addToMap(map, c.body);
    }
    for (const c of sec.secondaryCards || []) {
      addToMap(map, c.title);
      addToMap(map, c.body);
    }
    if (sec.equation) {
      addToMap(map, sec.equation.title);
      for (const l of sec.equation.legend || []) addToMap(map, l);
    }
    if (sec.callout) {
      addToMap(map, sec.callout.title);
      addToMap(map, sec.callout.body);
    }
    for (const tbl of sec.tables || []) {
      addToMap(map, tbl.heading);
      for (const row of tbl.rows || []) {
        for (const cell of row) addToMap(map, cell);
      }
    }
    if (sec.predictions?.length) {
      addToMap(map, "Predicted Exam Hotspots");
      for (const pred of sec.predictions) {
        addToMap(map, pred.title);
        addToMap(map, pred.whyLikely);
        addToMap(map, pred.watchOut);
      }
    }
  }
  for (const q of ch.questions) {
    addToMap(map, q.title);
    for (const b of splitRichBlocks(q.prompt)) addToMap(map, b);
    for (const g of q.givens || []) addToMap(map, g);
    for (const t of q.traps || []) addToMap(map, t);
    for (const o of q.options || []) {
      addToMap(map, o.text);
      addToMap(map, o.why);
    }
    for (const st of q.steps || []) {
      for (const b of splitRichBlocks(st.content)) addToMap(map, b);
    }
  }
  fs.writeFileSync(path.join(outDir, `en-${ch.id}.json`), JSON.stringify(map, null, 2) + "\n", "utf8");
  const n = Object.keys(map).length;
  total += n;
  console.log(`${ch.id}: ${n} strings`);
}
console.log("TOTAL UNIQUE TRANSLATABLE STRINGS:", total);
