import React from "react";
import { Stagger, StaggerItem } from "@/components/site/motion";
import { Tick } from "./ui";

type Lang = "en" | "es";

/* Pieces both pilot sections share: the drafted one and the one a visitor fills in. */

export function Row({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1.5 border-t border-white/10 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
      <dt className="text-[0.9375rem] leading-[1.5] text-white/50 sm:pt-px">{label}</dt>
      <dd className="text-[1.0625rem] leading-[1.45] text-white">{children ?? value}</dd>
    </div>
  );
}

/** How the pilot runs; the first step carries the outcomes it's most often built around. */
export function PilotSteps({ title, steps, focus }: { title: string; steps: readonly string[]; focus: readonly string[] }) {
  return (
    <>
      <h3 className="type-h4 relative mt-10 sm:mt-12">{title}</h3>
      <Stagger as="ol" className="relative mt-6" stagger={0.09}>
        {steps.map((step, i) => (
          <StaggerItem as="li" key={step} className="relative flex gap-4 pb-6 last:pb-0">
            {/* The thread between steps. */}
            {i < steps.length - 1 && <span className="absolute bottom-0 left-4 top-9 w-px bg-white/15" aria-hidden="true" />}
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 text-[0.9375rem] tabular-nums text-white">
              {i + 1}
            </span>
            <div className="min-w-0 pt-1">
              <p className="text-[1rem] leading-[1.6] text-white/75">{step}</p>
              {i === 0 && focus.length > 0 && (
                <ul className="mt-3.5 flex flex-wrap gap-2">
                  {focus.map((f) => (
                    <li key={f} className="rounded-[0.875rem] bg-white/[0.08] px-3.5 py-1.5 sm:rounded-full text-[0.875rem] leading-[1.4] text-white ring-1 ring-inset ring-white/15">
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}

/** "Tuesday, December 15 at 3:30 PM" / "martes, 15 de diciembre a las 3:30 p.m.", in the visitor's own time. */
export function callWhen(d: Date, lang: Lang): string {
  if (lang !== "es") return new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).format(d);
  const day = new Intl.DateTimeFormat("es-419", { weekday: "long", day: "numeric", month: "long" }).format(d);
  const time = new Intl.DateTimeFormat("es-419", { hour: "numeric", minute: "2-digit" }).format(d);
  return `${day} a las ${time}`;
}

/** The green-ticked confirmation once the request is in. */
export function Confirmed({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-3 rounded-[1rem] bg-gray-5 px-4 py-4 text-[1.0625rem] font-medium leading-[1.5] text-ink">
      <Tick tone="success" className="mt-0.5" />
      <span>{children}</span>
    </p>
  );
}
