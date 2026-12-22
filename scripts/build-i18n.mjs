import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import katex from "katex";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const srcDir = path.join(root, "data/i18n");
const outDir = path.join(root, "public/i18n");

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderLatex(tex, displayMode = false) {
  let clean = tex.trim();
  if (displayMode && /&(?:\s*=|\s*\\(?:le|ge|iff|approx|propto|in|to))/.test(clean) && !/\\begin\{align/.test(clean)) {
    clean = `\\begin{aligned}\n${clean}\n\\end{aligned}`;
  }
  return katex.renderToString(clean, {
    displayMode,
    throwOnError: true,
    strict: "ignore",
    trust: false,
  });
}

function renderInlineMarkdown(text) {
  const codeTokens = [];
  let s = text.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `@@CODE_${idx}@@`;
  });

  const mathTokens = [];
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
    const idx = mathTokens.length;
    mathTokens.push(`<div class="katex-block-wrap">${renderLatex(tex, true)}</div>`);
    return `@@MATH_${idx}@@`;
  });

  s = s.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
    const idx = mathTokens.length;
    mathTokens.push(renderLatex(tex, false));
    return `@@MATH_${idx}@@`;
  });

  s = escapeHtml(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");

  s = s.replace(/@@MATH_(\d+)@@/g, (_, idx) => mathTokens[Number(idx)] ?? "");
  s = s.replace(/@@CODE_(\d+)@@/g, (_, idx) => codeTokens[Number(idx)] ?? "");
  return s;
}

fs.mkdirSync(outDir, { recursive: true });
if (!fs.existsSync(srcDir)) {
  console.log("No data/i18n directory found; skipping.");
  process.exit(0);
}

const files = fs.readdirSync(srcDir).filter((f) => /^zh-.*\.json$/.test(f)).sort();
let totalEntries = 0;
let errors = 0;

for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(path.join(srcDir, file), "utf8"));
  const compiled = {};
  for (const [key, zhMd] of Object.entries(raw)) {
    if (typeof zhMd !== "string" || !zhMd.trim()) continue;
    try {
      compiled[key] = renderInlineMarkdown(zhMd.trim());
      totalEntries++;
    } catch (err) {
      errors++;
      console.error(`KaTeX error in ${file} [${key}]:`, err.message, "TEXT:", zhMd);
    }
  }
  fs.writeFileSync(path.join(outDir, file), JSON.stringify(compiled), "utf8");
  console.log(`Built public/i18n/${file}: ${Object.keys(compiled).length} entries`);
}

console.log(`Compiled ${files.length} bundles (${totalEntries} entries, ${errors} errors)`);
if (errors > 0) process.exit(1);
