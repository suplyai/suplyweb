/**
 * A small Markdown reader for the Field guide's articles: headings, paragraphs,
 * bold, italics, links, lists, quotes and tables, which is all the articles use.
 * It turns the text into plain data that ArticleBody draws with the site's own
 * styles. It is deterministic, so the server and the browser draw the same page.
 */

export type Inline =
  | { t: "text"; v: string }
  | { t: "strong" | "em"; c: Inline[] }
  | { t: "a"; href: string; c: Inline[] };

export type Align = "left" | "right" | "center" | null;

export type Block =
  | { t: "h"; level: 2 | 3 | 4; id: string; c: Inline[] }
  | { t: "p"; c: Inline[] }
  | { t: "quote"; c: Inline[][] }
  | { t: "ul" | "ol"; start: number; items: Inline[][] }
  | { t: "table"; align: Align[]; head: Inline[][]; rows: Inline[][][] }
  | { t: "hr" };

/** The plain text of some inline content. */
export function plain(c: Inline[]): string {
  return c.map((n) => (n.t === "text" ? n.v : plain(n.c))).join("");
}

/** A heading's anchor: lower case, accents dropped, words joined by hyphens. */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’'"“”]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The closing ")" of a link target, allowing balanced brackets inside it. */
function closeParen(s: string, from: number): number {
  let depth = 0;
  for (let i = from; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")") {
      if (depth === 0) return i;
      depth--;
    }
  }
  return -1;
}

/** The "]" that closes a link's text, allowing nested brackets. */
function closeBracket(s: string, from: number): number {
  let depth = 0;
  for (let i = from; i < s.length; i++) {
    if (s[i] === "[") depth++;
    else if (s[i] === "]") {
      if (depth === 0) return i;
      depth--;
    }
  }
  return -1;
}

export function parseInline(s: string): Inline[] {
  const out: Inline[] = [];
  let text = "";
  const flush = () => {
    if (text) out.push({ t: "text", v: text });
    text = "";
  };
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "[") {
      const end = closeBracket(s, i + 1);
      if (end > -1 && s[end + 1] === "(") {
        const close = closeParen(s, end + 2);
        if (close > -1) {
          flush();
          out.push({ t: "a", href: s.slice(end + 2, close).trim(), c: parseInline(s.slice(i + 1, end)) });
          i = close + 1;
          continue;
        }
      }
    }
    if (ch === "*" && s[i + 1] === "*") {
      const end = s.indexOf("**", i + 2);
      if (end > i + 2) {
        flush();
        out.push({ t: "strong", c: parseInline(s.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    // A single asterisk opens emphasis only before a letter and closes only after one.
    if (ch === "*" && s[i + 1] !== "*" && s[i + 1] !== " " && s[i + 1] !== undefined) {
      let end = i + 1;
      while ((end = s.indexOf("*", end)) > -1 && (s[end + 1] === "*" || s[end - 1] === " ")) end += s[end + 1] === "*" ? 2 : 1;
      if (end > i + 1) {
        flush();
        out.push({ t: "em", c: parseInline(s.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    text += ch;
    i++;
  }
  flush();
  return out;
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

const isDivider = (line: string) => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line);

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  const ids = new Map<string, number>();
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    const heading = /^(#{2,4})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const c = parseInline(heading[2]);
      const base = slugify(plain(c)) || "section";
      const n = ids.get(base) ?? 0;
      ids.set(base, n + 1);
      blocks.push({ t: "h", level: heading[1].length as 2 | 3 | 4, id: n ? `${base}-${n + 1}` : base, c });
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ t: "hr" });
      i++;
      continue;
    }

    if (line.startsWith(">")) {
      const paras: string[][] = [[]];
      while (i < lines.length && lines[i].startsWith(">")) {
        const inner = lines[i].replace(/^>\s?/, "");
        if (inner.trim()) paras[paras.length - 1].push(inner.trim());
        else if (paras[paras.length - 1].length) paras.push([]);
        i++;
      }
      blocks.push({ t: "quote", c: paras.filter((p) => p.length).map((p) => parseInline(p.join(" "))) });
      continue;
    }

    const bullet = /^\s*([-*+]|\d+[.)])\s+/.exec(line);
    if (bullet) {
      const ordered = /\d/.test(bullet[1]);
      const items: string[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const m = /^\s*([-*+]|\d+[.)])\s+(.*)$/.exec(l);
        if (m && /\d/.test(m[1]) === ordered) items.push(m[2]);
        else if (l.trim() && /^\s{2,}/.test(l) && items.length) items[items.length - 1] += ` ${l.trim()}`;
        else break;
        i++;
      }
      blocks.push({ t: ordered ? "ol" : "ul", start: ordered ? parseInt(bullet[1], 10) : 1, items: items.map(parseInline) });
      continue;
    }

    if (line.trim().startsWith("|") && i + 1 < lines.length && isDivider(lines[i + 1])) {
      const head = cells(line);
      const align: Align[] = cells(lines[i + 1]).map((c) =>
        c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : null,
      );
      i += 2;
      const rows: Inline[][][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const r = cells(lines[i]);
        rows.push(head.map((_, k) => parseInline(r[k] ?? "")));
        i++;
      }
      blocks.push({ t: "table", align: head.map((_, k) => align[k] ?? null), head: head.map(parseInline), rows });
      continue;
    }

    // A paragraph runs to the next blank line or the start of another block.
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{2,4}\s|>|\s*([-*+]|\d+[.)])\s+|(-{3,}|\*{3,})\s*$)/.test(lines[i]) &&
      !(lines[i].trim().startsWith("|") && i + 1 < lines.length && isDivider(lines[i + 1]))
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ t: "p", c: parseInline(para.join(" ")) });
  }
  return blocks;
}

/** Every link target in the text, in order, without repeats. */
export function linksIn(blocks: Block[]): string[] {
  const found: string[] = [];
  const walk = (c: Inline[]) =>
    c.forEach((n) => {
      if (n.t === "a" && !found.includes(n.href)) found.push(n.href);
      if (n.t !== "text") walk(n.c);
    });
  for (const b of blocks) {
    if (b.t === "h" || b.t === "p") walk(b.c);
    else if (b.t === "quote" || b.t === "ul" || b.t === "ol") (b.t === "quote" ? b.c : b.items).forEach(walk);
    else if (b.t === "table") [b.head, ...b.rows].forEach((r) => r.forEach(walk));
  }
  return found;
}

/** The number of words in the text, for structured data. */
export function wordCount(src: string): number {
  return (src.replace(/\]\([^)]*\)/g, "]").match(/[\p{L}\p{N}][\p{L}\p{N}’'.,-]*/gu) ?? []).length;
}
