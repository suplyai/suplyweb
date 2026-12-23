import { parseMarkdown, type Block } from "@/lib/markdown";
import { GUIDE_ARTICLES, type GuideEntry } from "./catalog";

/**
 * The articles' text, read from ./articles/*.md when the site is built. The
 * prerender checks that every article in the catalog has its file (prerender.ts).
 */
const files = import.meta.glob("./articles/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const TEXT: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([file, text]) => [file.replace(/^.*\//, "").replace(/\.md$/, ""), text]),
);

const parsed = new Map<string, Block[]>();

export interface GuideArticleContent extends GuideEntry {
  text: string;
  blocks: Block[];
}

/** An article with its text, or undefined for a slug the guide doesn't have. */
export function articleContent(slug: string): GuideArticleContent | undefined {
  const entry = GUIDE_ARTICLES.find((a) => a.slug === slug);
  const text = TEXT[slug];
  if (!entry || text === undefined) return undefined;
  if (!parsed.has(slug)) parsed.set(slug, parseMarkdown(text));
  return { ...entry, text, blocks: parsed.get(slug)! };
}
