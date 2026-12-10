import React, { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Layout, PageHero } from "@/components/site/Layout";
import { scrollToTarget } from "@/components/site/SmoothScroll";
import { slugify } from "@/components/company/parts";
import { cn } from "@/lib/utils";
import "@/components/company/company.css";

interface Section {
  heading: string;
  content: React.ReactNode;
}

interface Props {
  title: string;
  effectiveDate: string;
  sections: Section[];
}

/**
 * Shared shell for the terms, privacy and cookie pages: a calm, left-aligned
 * hero with the effective date, a sticky contents list on desktop that follows
 * the reader, and the policy text set in prose-suply.
 */
export function LegalPage({ title, effectiveDate, sections }: Props) {
  const reduced = useReducedMotion();
  const ids = useMemo(() => sections.map((s) => slugify(s.heading)), [sections]);
  const [active, setActive] = useState(ids[0]);

  // Highlight the section the reader is in.
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);

  const jump = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    event.preventDefault();
    // Keep Lenis' own anchor handling out of it: html's scroll-padding already clears the header.
    event.stopPropagation();
    if (reduced) el.scrollIntoView({ behavior: "auto" });
    else scrollToTarget(el);
    window.history.replaceState(null, "", `#${id}`);
    el.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    setActive(id);
  };

  return (
    <Layout lang="en">
      <PageHero
        align="left"
        title={title}
        intro={<p className="text-l-body">Effective date: {effectiveDate}</p>}
        className="pb-10 md:pb-14"
      />

      <div className="container-x pb-24 md:pb-36">
        <div className="grid gap-10 border-t border-gray-20 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-6">
          <nav aria-label={title} className="hidden lg:col-span-4 lg:block xl:col-span-3">
            <ol className="sticky top-[calc(var(--header-h)+2rem)] max-h-[calc(100vh-var(--header-h)-4rem)] overflow-y-auto border-l border-gray-20" data-lenis-prevent>
              {sections.map((s, i) => (
                <li key={ids[i]}>
                  <a
                    href={`#${ids[i]}`}
                    onClick={(e) => jump(e, ids[i])}
                    aria-current={active === ids[i] ? "location" : undefined}
                    className={cn(
                      "-ml-px flex min-h-11 items-center border-l-2 py-1.5 pl-4 pr-2 text-[0.9375rem] leading-snug transition-colors duration-300",
                      active === ids[i] ? "border-ink text-ink" : "border-transparent text-gray-60 hover:text-ink",
                    )}
                  >
                    {i + 1}. {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="min-w-0 lg:col-span-8 lg:col-start-5 xl:col-span-7 xl:col-start-5">
            <div className="prose-suply max-w-[46rem]">
              {sections.map((s, i) => (
                <section key={ids[i]} id={ids[i]} className="pt-12 first:pt-0 md:pt-14">
                  <h2 tabIndex={-1} className="mb-5 mt-0 text-[1.5rem] outline-none md:text-[1.75rem]">
                    {i + 1}. {s.heading}
                  </h2>
                  {s.content}
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
