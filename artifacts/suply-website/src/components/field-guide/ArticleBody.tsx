import { Fragment, type ReactNode } from "react";
import { SmartLink } from "@/components/site/primitives";
import { cn } from "@/lib/utils";
import { plain, type Align, type Block, type Inline } from "@/lib/markdown";

/**
 * A Field guide article, drawn from its Markdown in the site's editorial style:
 * the same type, links and quotes as the reports. The opening paragraph is set
 * larger, as the lead.
 */

const BODY = "text-[1.0625rem] leading-[1.75] text-gray-70 md:text-[1.125rem]";
const SCROLL_MT = "scroll-mt-[calc(var(--header-h)+1.5rem)]";

/** Links to suply.ai open the page in place; everything else is a source, in a new tab. */
export function siteHref(href: string): string {
  const m = /^https?:\/\/(?:www\.)?suply\.ai(\/[^?#]*)?([?#].*)?$/i.exec(href);
  if (!m) return href;
  return ((m[1] ?? "/").replace(/\/+$/, "") || "/") + (m[2] ?? "");
}

function A({ href, children }: { href: string; children: ReactNode }) {
  const to = siteHref(href);
  const external = /^https?:/.test(to);
  return (
    <SmartLink
      href={to}
      className="text-ink underline decoration-gray-30 decoration-1 underline-offset-[0.2em] transition-[text-decoration-color] duration-300 hover:decoration-ink"
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </SmartLink>
  );
}

export function Inlines({ c }: { c: Inline[] }) {
  return (
    <>
      {c.map((n, i) => {
        if (n.t === "text") return <Fragment key={i}>{n.v}</Fragment>;
        if (n.t === "a")
          return (
            <A key={i} href={n.href}>
              <Inlines c={n.c} />
            </A>
          );
        if (n.t === "strong")
          return (
            <strong key={i} className="font-medium text-ink">
              <Inlines c={n.c} />
            </strong>
          );
        return (
          <em key={i}>
            <Inlines c={n.c} />
          </em>
        );
      })}
    </>
  );
}

const alignClass = (a: Align) => (a === "right" ? "text-right tabular-nums" : a === "center" ? "text-center" : "text-left");

type TableBlock = Extract<Block, { t: "table" }>;

/** A wordy table on a phone: one block per row, each value under its column's name. */
function StackedRows({ b }: { b: TableBlock }) {
  return (
    <div className="my-10 border-t border-ink sm:hidden">
      {b.rows.map((r, j) => (
        <div key={j} className="border-b border-gray-20 py-4">
          <p className="text-[1rem] font-medium leading-snug text-ink">
            <Inlines c={r[0]} />
          </p>
          <dl className="mt-2.5 space-y-2 text-[0.9375rem] leading-snug">
            {r.slice(1).map((c, k) =>
              b.align[k + 1] === "right" ? (
                <div key={k} className="flex items-baseline justify-between gap-4">
                  <dt className="text-gray-50">
                    <Inlines c={b.head[k + 1]} />
                  </dt>
                  <dd className="shrink-0 tabular-nums text-ink">
                    <Inlines c={c} />
                  </dd>
                </div>
              ) : (
                <div key={k}>
                  <dt className="text-gray-50">
                    <Inlines c={b.head[k + 1]} />
                  </dt>
                  <dd className="mt-0.5 text-gray-70">
                    <Inlines c={c} />
                  </dd>
                </div>
              ),
            )}
          </dl>
        </div>
      ))}
    </div>
  );
}

function Table({ b }: { b: TableBlock }) {
  // Three or more columns with sentences after the first: too narrow on a phone, so the rows stack there.
  const stack = b.head.length >= 3 && [b.head, ...b.rows].some((r) => r.slice(1).some((c) => plain(c).length > 28));
  const label = b.head.map((c) => plain(c)).join(", ");
  return (
    <>
      {stack && <StackedRows b={b} />}
      <div
        role="region"
        aria-label={`Table: ${label}`}
        tabIndex={0}
        className={cn("-mx-4 my-10 overflow-x-auto px-4 focus-visible:outline-offset-4", stack && "hidden sm:block")}
      >
        <table className="w-full border-collapse text-[0.9375rem] leading-snug md:text-[1rem]">
          <thead>
            <tr>
              {b.head.map((c, k) => (
                <th
                  key={k}
                  scope="col"
                  className={cn("border-b border-ink pb-3 pr-5 align-bottom text-[0.875rem] font-medium text-gray-60 last:pr-0", alignClass(b.align[k]))}
                >
                  <Inlines c={c} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.rows.map((r, j) => (
              <tr key={j} className="border-b border-gray-20">
                {r.map((c, k) =>
                  k === 0 ? (
                    <th key={k} scope="row" className={cn("py-3.5 pr-5 align-top font-normal text-ink last:pr-0", alignClass(b.align[k]))}>
                      <Inlines c={c} />
                    </th>
                  ) : (
                    <td key={k} className={cn("py-3.5 pr-5 align-top text-gray-70 last:pr-0", alignClass(b.align[k]))}>
                      <Inlines c={c} />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function BlockView({ b, lead }: { b: Block; lead?: boolean }) {
  switch (b.t) {
    case "h": {
      const cls = cn(SCROLL_MT, b.level === 2 ? "type-h3 mb-5 mt-14 md:mt-16" : "type-h4 mb-4 mt-10");
      const Tag = b.level === 2 ? "h2" : b.level === 3 ? "h3" : "h4";
      return (
        <Tag id={b.id} className={cls}>
          <Inlines c={b.c} />
        </Tag>
      );
    }
    case "p":
      return lead ? (
        <p className="text-xl-body mb-8 text-ink">
          <Inlines c={b.c} />
        </p>
      ) : (
        <p className={cn(BODY, "mb-6")}>
          <Inlines c={b.c} />
        </p>
      );
    case "quote":
      return (
        <blockquote className="my-10 max-w-[38rem] rounded-[1.75rem] rounded-bl-[0.5rem] bg-sage-10 px-6 py-5 md:px-8 md:py-6">
          {b.c.map((c, i) => (
            <p key={i} className="text-l-body text-ink [&+p]:mt-3">
              <Inlines c={c} />
            </p>
          ))}
        </blockquote>
      );
    case "ul":
    case "ol": {
      const List = b.t;
      return (
        <List
          start={b.t === "ol" && b.start !== 1 ? b.start : undefined}
          className={cn(BODY, "mb-8 space-y-3 pl-6", b.t === "ul" ? "list-disc marker:text-gray-40" : "list-decimal marker:text-gray-50")}
        >
          {b.items.map((c, i) => (
            <li key={i} className="pl-1">
              <Inlines c={c} />
            </li>
          ))}
        </List>
      );
    }
    case "table":
      return <Table b={b} />;
    case "hr":
      return <hr className="my-12 border-gray-20" />;
  }
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} b={b} lead={i === 0 && b.t === "p"} />
      ))}
    </>
  );
}
