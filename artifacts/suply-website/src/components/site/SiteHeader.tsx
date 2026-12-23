import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useLocation } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Globe } from "lucide-react";
import {
  CONTACT_EMAIL,
  LOGIN_URL,
  counterpart,
  href as hrefFor,
  isGroup,
  mainNav,
  rememberLang,
  ui,
  type Lang,
  type NavGroup,
} from "@/content/nav";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { Arrow, DiagonalArrow, SmartLink, openCal } from "./primitives";
import { setScrollLocked } from "./SmoothScroll";
import { MenuArt } from "./MenuArt";
import { OfficeMap } from "./OfficeMap";
import { EASE_EXPO } from "./motion";

/** A page's address with its trailing slash, as the host serves it, so a full load skips the redirect. */
const slashed = (path: string) => (path.includes("?") || path.endsWith("/") ? path : `${path}/`);

/**
 * EN / ES. Both languages are pages of this app, so the switch moves to the other
 * one in place instead of reloading the site. It answers the moment it's pressed:
 * the two labels swap places and the globe turns while the other page is built,
 * and further presses are ignored until it's there. The motion is transform only,
 * so it keeps running while the new page renders. A new-tab click, or a browser
 * without scripts, follows the link as before.
 */
function LangSwitch({ lang, className, onNavigate }: { lang: Lang; className?: string; onNavigate?: () => void }) {
  const [location, navigate] = useLocation();
  const reduced = useReducedMotion();
  const [shift, setShift] = useState<number | null>(null);
  const current = useRef<HTMLSpanElement>(null);
  const next = useRef<HTMLSpanElement>(null);
  // Ready again if this header stays on screen once the page has changed.
  useEffect(() => setShift(null), [location]);
  const target = counterpart(location, lang);
  if (!target) return null;
  const other: Lang = lang === "en" ? "es" : "en";
  const pending = shift !== null;

  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (pending) return;
    rememberLang(other);
    const a = current.current?.getBoundingClientRect();
    const b = next.current?.getBoundingClientRect();
    setShift(a && b && !reduced ? b.left + b.width / 2 - (a.left + a.width / 2) : 0);
    // Let the swap start on screen, then build the other page. The assessment reads its language once, when it opens.
    window.setTimeout(() => {
      onNavigate?.();
      if (target.includes("?")) window.location.assign(target);
      else navigate(target);
    }, reduced ? 0 : 180);
  };

  const move = (x: number) => (pending ? { transform: `translateX(${x}px)` } : undefined);
  return (
    <a
      href={slashed(target)}
      hrefLang={other}
      onClick={go}
      aria-busy={pending || undefined}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border border-gray-20 px-3 text-sm transition-colors hover:border-ink",
        pending && "pointer-events-none border-ink",
        className,
      )}
      aria-label={other === "es" ? "Ver en español" : "View in English"}
    >
      <Globe className={cn("h-4 w-4 text-gray-50 transition-colors", pending && "text-ink", pending && !reduced && "animate-spin")} aria-hidden />
      <span
        ref={current}
        style={move(shift ?? 0)}
        className={cn("inline-block font-medium transition-[color,transform] duration-300 ease-brand", pending && "text-gray-50")}
      >
        {lang.toUpperCase()}
      </span>
      <span className="text-gray-40" aria-hidden>
        /
      </span>
      <span
        ref={next}
        style={move(-(shift ?? 0))}
        className={cn("inline-block text-gray-50 transition-[color,transform] duration-300 ease-brand", pending && "text-ink")}
      >
        {other.toUpperCase()}
      </span>
    </a>
  );
}

function MegaPanel({ group, lang, onNavigate }: { group: NavGroup; lang: Lang; onNavigate: () => void }) {
  const reduced = useReducedMotion();
  return (
    <div className="container-wide">
      <div className="mt-3 grid grid-cols-12 gap-4 rounded-[1.75rem] bg-white p-4 shadow-[0_30px_80px_-30px_rgba(7,7,7,0.35)]">
        <div className="col-span-3 flex flex-col justify-between overflow-hidden rounded-[1.25rem] bg-gray-5 p-5">
          <div>
            <p className="type-h4">{group.label[lang]}</p>
            {group.intro && <p className="mt-3 text-sm leading-relaxed text-gray-60">{group.intro[lang]}</p>}
          </div>
          {group.overview && (
            <SmartLink
              href={hrefFor(group.overview, lang)}
              onClick={onNavigate}
              className="btn btn-primary-sm mt-6 self-start px-5 py-3 text-[0.9375rem]"
            >
              <span>{group.overview.label[lang]}</span>
              <Arrow className="h-3.5 w-3.5" />
            </SmartLink>
          )}
          {group.address && (
            <>
              <address className={cn("text-sm not-italic leading-relaxed text-gray-60", group.intro ? "mt-4" : "mt-3")}>
                {group.address.join(", ")}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-1.5 block w-fit text-[0.9375rem] font-medium text-ink underline decoration-gray-30 underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {CONTACT_EMAIL}
                </a>
              </address>
              {/* The map fills the rest of the card, out to its edges, fading in under the text. */}
              <div className="relative -mx-5 -mb-5 mt-2 min-h-[7.5rem] flex-1">
                <OfficeMap className="absolute inset-0 h-full w-full [mask-image:linear-gradient(180deg,transparent,#000_30%)]" />
              </div>
            </>
          )}
        </div>
        <ul className="col-span-6 grid grid-cols-2 gap-3">
          {group.links.map((l, i) => (
            <motion.li
              key={l.href}
              className={l.wide ? "col-span-2" : undefined}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_EXPO, delay: 0.04 + i * 0.03 }}
            >
              <SmartLink
                href={hrefFor(l, lang)}
                onClick={onNavigate}
                className={cn(
                  "group flex h-full flex-col rounded-[1rem] border px-4 py-3.5 transition-colors hover:border-ink",
                  l.dark
                    ? "border-ink bg-ink text-white hover:border-gray-80 hover:bg-gray-80"
                    : l.highlight
                      ? "border-sage-20 bg-sage-20"
                      : l.wide || l.tint
                        ? "border-sage-20 bg-sage-10"
                        : "border-gray-20 hover:bg-gray-2",
                )}
              >
                <span className="flex items-center justify-between gap-2 text-[0.9375rem] font-medium">
                  {l.label[lang]}
                  {/^https?:/.test(l.href) ? (
                    <DiagonalArrow className="h-3.5 w-3.5 text-gray-40 transition-colors group-hover:text-ink" />
                  ) : (
                    <Arrow
                      className={cn(
                        "h-3.5 w-3.5 transition-all",
                        l.highlight || l.wide || l.tint || l.dark
                          ? "group-hover:translate-x-[3px]"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                        l.dark && "text-signal",
                      )}
                    />
                  )}
                </span>
                {l.description && (
                  <span className={cn("mt-1 block text-[0.8125rem] leading-snug", l.dark ? "text-gray-30" : "text-gray-60")}>
                    {l.description[lang]}
                  </span>
                )}
              </SmartLink>
            </motion.li>
          ))}
        </ul>
        {group.feature && (
          <SmartLink
            href={hrefFor(group.feature, lang)}
            onClick={onNavigate}
            className="group col-span-3 flex flex-col"
          >
            {/* Grows to the links' height, so the caption lines up with the last card. */}
            <span className="relative block min-h-[12.5rem] flex-1 overflow-hidden rounded-[1.25rem] bg-sage-10">
              <MenuArt
                kind={group.feature.art}
                className="absolute inset-0 h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
              <span className="icon-btn icon-btn-light absolute bottom-3 right-3 h-9 w-9 transition-transform duration-300 group-hover:rotate-45">
                <DiagonalArrow className="h-3.5 w-3.5" />
              </span>
            </span>
            <span className="mt-3 px-1">
              <span className="block text-[0.875rem] font-medium text-gray-50">{group.feature.eyebrow[lang]}</span>
              <span className="mt-1.5 block text-[0.9375rem] leading-snug">{group.feature.title[lang]}</span>
            </span>
          </SmartLink>
        )}
      </div>
    </div>
  );
}

function MobileMenu({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const [openId, setOpenId] = useState<string | null>("product");
  const reduced = useReducedMotion();
  return (
    <motion.div
      key="mobile"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col overflow-y-auto bg-white lg:hidden"
      data-lenis-prevent
    >
      <nav aria-label="Mobile" className="container-x flex-1 py-4">
        <ul className="divide-y divide-gray-10">
          {mainNav.map((item, i) => (
            <motion.li
              key={item.id}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_EXPO, delay: 0.05 + i * 0.05 }}
              className="py-1"
            >
              {isGroup(item) ? (
                <>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between py-4 text-left text-[1.625rem] leading-tight tracking-[-0.03em]"
                    aria-expanded={openId === item.id}
                    onClick={() => setOpenId((v) => (v === item.id ? null : item.id))}
                  >
                    {item.label[lang]}
                    <ChevronDown
                      className={cn("h-5 w-5 text-gray-50 transition-transform duration-300", openId === item.id && "rotate-180")}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {openId === item.id && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: EASE_EXPO }}
                        className="overflow-hidden"
                      >
                        {item.links.map((l) => (
                          <li key={l.href}>
                            <SmartLink
                              href={hrefFor(l, lang)}
                              onClick={onClose}
                              className={cn(
                                "flex items-start justify-between gap-4 rounded-2xl py-3",
                                l.dark
                                  ? "my-1 bg-ink px-4 text-white"
                                  : l.highlight
                                    ? "my-1 bg-sage-20 px-4"
                                    : l.wide || l.tint
                                      ? "my-1 bg-sage-10 px-4"
                                      : "px-1",
                              )}
                            >
                              <span>
                                <span className="block text-[1.0625rem]">{l.label[lang]}</span>
                                {l.description && (
                                  <span className={cn("mt-0.5 block text-sm", l.dark ? "text-gray-30" : "text-gray-50")}>
                                    {l.description[lang]}
                                  </span>
                                )}
                              </span>
                              <Arrow
                                className={cn(
                                  "mt-1.5 h-4 w-4 shrink-0",
                                  l.dark ? "text-signal" : l.highlight || l.wide || l.tint ? "text-ink" : "text-gray-40",
                                )}
                              />
                            </SmartLink>
                          </li>
                        ))}
                        {item.overview && (
                          <li>
                            <SmartLink
                              href={hrefFor(item.overview, lang)}
                              onClick={onClose}
                              className="flex items-center justify-between gap-4 rounded-2xl px-1 py-3 font-medium"
                            >
                              <span className="text-[1.0625rem]">{item.overview.label[lang]}</span>
                              <Arrow className="h-4 w-4" />
                            </SmartLink>
                          </li>
                        )}
                        <li className="h-3" aria-hidden />
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <SmartLink
                  href={hrefFor(item, lang)}
                  onClick={onClose}
                  className="flex items-center justify-between py-4 text-[1.625rem] leading-tight tracking-[-0.03em]"
                >
                  {item.label[lang]}
                  <Arrow className="h-5 w-5 text-gray-40" />
                </SmartLink>
              )}
            </motion.li>
          ))}
        </ul>
      </nav>
      <div className="container-x sticky bottom-0 border-t border-gray-10 bg-white py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={() => {
              onClose();
              openCal();
            }}
          >
            <span>{ui.talk[lang]}</span>
            <Arrow />
          </button>
          <a href={LOGIN_URL} className="btn btn-outline-lg">
            {ui.login[lang]}
          </a>
        </div>
        <div className="mt-3 flex justify-center">
          <LangSwitch lang={lang} onNavigate={onClose} />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * A section that needs the whole screen (the home journey, pinned on a phone,
 * or its receipt hanging from the top of the screen) keeps the header away
 * while it's there, so scrolling back a little doesn't bring the header down
 * over it. Each section holds it under its own name, and it stays away while
 * any of them does.
 */
const holders = new Set<string>();
let held = false;
const onHold = new Set<() => void>();
export function holdHeader(on: boolean, who = "page") {
  if (on) holders.add(who);
  else holders.delete(who);
  if (held === holders.size > 0) return;
  held = holders.size > 0;
  onHold.forEach((f) => f());
}

export function SiteHeader({ lang = "en" }: { lang?: Lang }) {
  const [location] = useLocation();
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
  const lastY = useRef(0);

  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [location]);

  // Slide away when scrolling down, back when scrolling up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      if (held) setHidden(true);
      else if (y < 400) setHidden(false);
      else if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
      lastY.current = y;
    };
    const onHeld = () => {
      if (held) setHidden(true);
    };
    onScroll();
    onHold.add(onHeld);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      onHold.delete(onHeld);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setScrollLocked(mobileOpen);
    return () => setScrollLocked(false);
  }, [mobileOpen]);

  const openGroup = mainNav.find((n) => isGroup(n) && n.id === open) as NavGroup | undefined;
  const showHeader = !hidden || !!open || mobileOpen;

  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 160);
  };
  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const closeAll = () => {
    setOpen(null);
    setMobileOpen(false);
  };
  const homeHref = lang === "es" ? "/es" : "/";

  return (
    <>
      <a
        href="#main"
        className="btn btn-primary-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
      >
        {ui.skip[lang]}
      </a>
      <header
        className={cn(
          "sticky top-0 z-50 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          // No transform while shown: a transformed header would contain its fixed mobile menu.
          showHeader ? "" : "-translate-y-full",
        )}
        onMouseLeave={scheduleClose}
        onMouseEnter={cancelClose}
      >
        <div className="relative z-10 bg-white">
          {/* On phones the logo lines up with the page and menu text, a step in from the edge. */}
          <div className="container-wide flex h-[var(--header-h)] items-center gap-4 px-4 lg:px-6">
            <Logo href={homeHref} onNavigate={closeAll} />

            <nav aria-label="Main" className="mx-auto hidden lg:block">
              <ul className="flex items-center gap-0.5">
                {mainNav.map((item) =>
                  isGroup(item) ? (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={cn(
                          "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.9375rem] transition-colors hover:bg-gray-5",
                          open === item.id && "bg-gray-5",
                        )}
                        aria-expanded={open === item.id}
                        aria-controls="mega-panel"
                        onClick={() => {
                          const justHovered = Date.now() - hoverOpenedAt.current < 600;
                          setOpen((v) => (v === item.id && !justHovered ? null : item.id));
                        }}
                        onMouseEnter={() => {
                          cancelClose();
                          if (open !== item.id) hoverOpenedAt.current = Date.now();
                          setOpen(item.id);
                        }}
                      >
                        {item.label[lang]}
                        <ChevronDown
                          className={cn("h-3.5 w-3.5 transition-transform duration-300", open === item.id && "rotate-180")}
                        />
                      </button>
                    </li>
                  ) : (
                    <li key={item.id}>
                      <SmartLink
                        href={hrefFor(item, lang)}
                        onMouseEnter={() => setOpen(null)}
                        className="block rounded-full px-3.5 py-2 text-[0.9375rem] transition-colors hover:bg-gray-5"
                      >
                        {item.label[lang]}
                      </SmartLink>
                    </li>
                  ),
                )}
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <LangSwitch lang={lang} className="hidden xl:inline-flex" />
              <a
                href={LOGIN_URL}
                className="hidden rounded-full px-3.5 py-2 text-[0.9375rem] transition-colors hover:bg-gray-5 md:inline-flex"
              >
                {ui.login[lang]}
              </a>
              <button type="button" className="btn btn-primary-sm hidden sm:inline-flex" onClick={openCal}>
                <span>{ui.talk[lang]}</span>
                <Arrow />
              </button>
              {/* A wide pill with two long lines that fold into a cross. */}
              <button
                type="button"
                className="icon-btn h-11 w-14 bg-gray-5 hover:bg-gray-10 lg:hidden"
                aria-label={mobileOpen ? ui.close[lang] : ui.menu[lang]}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((v) => !v)}
              >
                <span aria-hidden className="relative block h-3 w-[1.375rem]">
                  <motion.span
                    className="absolute inset-x-0 top-0 h-[1.75px] rounded-full bg-current"
                    initial={false}
                    animate={mobileOpen ? { y: 5.125, rotate: 45 } : { y: 0, rotate: 0 }}
                    transition={{ duration: 0.35, ease: EASE_EXPO }}
                  />
                  <motion.span
                    className="absolute inset-x-0 bottom-0 h-[1.75px] rounded-full bg-current"
                    initial={false}
                    animate={mobileOpen ? { y: -5.125, rotate: -45 } : { y: 0, rotate: 0 }}
                    transition={{ duration: 0.35, ease: EASE_EXPO }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {openGroup && (
            <motion.div
              id="mega-panel"
              key={openGroup.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_EXPO }}
              className="absolute inset-x-0 top-full hidden lg:block"
            >
              <MegaPanel group={openGroup} lang={lang} onNavigate={() => setOpen(null)} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>{mobileOpen && <MobileMenu lang={lang} onClose={closeAll} />}</AnimatePresence>
      </header>

      <AnimatePresence>
        {openGroup && (
          <motion.div
            key="scrim"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-40 hidden bg-[rgba(140,137,136,0.45)] backdrop-blur-[6px] lg:block"
          />
        )}
      </AnimatePresence>
    </>
  );
}

