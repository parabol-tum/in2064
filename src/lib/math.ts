import katex from "katex";
import { isTranslatableText, zhAttr, zhKey } from "./i18n";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderLatex(tex: string, displayMode = false): string {
  let clean = tex.trim();
  // Auto-wrap bare multi-line alignment blocks (`&=` / `&\\le` / `&\\iff` outside aligned/align)
  if (displayMode && /&(?:\s*=|\s*\\(?:le|ge|iff|approx|propto|in|to))/.test(clean) && !/\\begin\{align/.test(clean)) {
    clean = `\\begin{aligned}\n${clean}\n\\end{aligned}`;
  }
  try {
    return katex.renderToString(clean, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
    });
  } catch {
    return `<code>${escapeHtml(tex)}</code>`;
  }
}

export function renderInlineMarkdown(text: string): string {
  const codeTokens: string[] = [];
  let s = text.replace(/`([^`]+)`/g, (_, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `@@CODE_${idx}@@`;
  });

  const mathTokens: string[] = [];
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => {
    const idx = mathTokens.length;
    mathTokens.push(`<div class="katex-block-wrap">${renderLatex(tex, true)}</div>`);
    return `@@MATH_${idx}@@`;
  });

  s = s.replace(/\$([^$\n]+?)\$/g, (_, tex: string) => {
    const idx = mathTokens.length;
    mathTokens.push(renderLatex(tex, false));
    return `@@MATH_${idx}@@`;
  });

  s = escapeHtml(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");

  s = s.replace(/@@MATH_(\d+)@@/g, (_, idx: string) => mathTokens[Number(idx)] ?? "");
  s = s.replace(/@@CODE_(\d+)@@/g, (_, idx: string) => codeTokens[Number(idx)] ?? "");
  return s;
}

export function renderInlineZh(text: string): string {
  const html = renderInlineMarkdown(text);
  if (!isTranslatableText(text)) return html;
  return `<span class="zh-src" data-zh="${zhKey(text)}">${html}</span>`;
}

export function renderRichText(md: string): string {
  if (!md) return "";
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Standalone display math block $$ ... $$ (handles both bare `$$` and `$$\begin{aligned}`)
    if (line.trim().startsWith("$$")) {
      const trimmed = line.trim();
      const buf: string[] = [];
      if (trimmed !== "$$" && trimmed.endsWith("$$") && trimmed.length > 4) {
        const inner = trimmed.slice(2, -2);
        out.push(`<div class="katex-block-wrap">${renderLatex(inner, true)}</div>`);
        i++;
        continue;
      }
      const afterOpen = trimmed.slice(2).trim();
      if (afterOpen) buf.push(afterOpen);
      i++;
      while (i < lines.length && !lines[i].trim().endsWith("$$")) {
        buf.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        const last = lines[i].trim();
        if (last.length > 2) buf.push(last.slice(0, -2));
        i++;
      }
      out.push(`<div class="katex-block-wrap">${renderLatex(buf.join("\n"), true)}</div>`);
      continue;
    }

    const heading = line.match(/^(#{3,4})\s+(.+)/);
    if (heading) {
      const tag = `h${heading[1].length}`;
      out.push(`<${tag}${zhAttr(heading[2])}>${renderInlineMarkdown(heading[2])}</${tag}>`);
      i++;
      continue;
    }

    // Markdown table
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseRow = (r: string) =>
        r
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInlineMarkdown(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((row) => `<tr>${row.map((c) => `<td>${renderInlineMarkdown(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
      out.push(`<div class="md-table-wrap"><table class="md-table">${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^\s*[-*]\s+/, "");
        items.push(`<li${zhAttr(rawItem)}>${renderInlineMarkdown(rawItem)}</li>`);
        i++;
      }
      out.push(`<ul class="md-list">${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const rawItem = lines[i].replace(/^\s*\d+\.\s+/, "");
        items.push(`<li${zhAttr(rawItem)}>${renderInlineMarkdown(rawItem)}</li>`);
        i++;
      }
      out.push(`<ol class="md-list">${items.join("")}</ol>`);
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const para: string[] = [];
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
    const joined = para.join(" ");
    out.push(`<p${zhAttr(joined)}>${renderInlineMarkdown(joined)}</p>`);
  }

  return out.join("\n");
}
