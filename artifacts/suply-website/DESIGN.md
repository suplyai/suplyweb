# Suply website design system

The public site is built on the Basalt design system (github.com/suplyai/basalt), which is itself modelled on trustly.com: regular-weight headlines with tight tracking, ink on white with sage neutrals, one signal-green accent, pill buttons, framed media, an 83rem grid and calm, expensive-feeling motion.

The original Suply look (Anton all-caps headings, mint, peach and cream panels) survives only inside `.suply-legacy`, which wraps the client decks (`/:slug`), the admin tools and sign-in. Public pages must not use it.

## Tokens (`src/index.css`)

| Use | Class |
| --- | --- |
| Text and dark panels | `text-ink`, `bg-ink` (#070707) |
| Accent: arrows, dots, focus rings, highlights on dark | `signal` (#45ed7d). On light backgrounds use `signal-deep` for text and `signal-soft` for fills |
| Grey neutrals | `gray-2, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100` (Tailwind's own grey scale is removed; `gray-50` is a mid grey) |
| Sage neutrals, for feature bands and cards | `sage-5 … sage-100` (`sage-10`/`sage-20` for light bands, `sage-80`/`sage-90` for dark sage) |
| States | `success`, `warning` / `warning-deep` / `warning-light`, `error` / `error-deep` / `error-light` |
| Fonts | `font-sans` (Inter, with TWK Lausanne Pan first when licensed), `font-mono` / `.mono` (Azeret Mono) for readings, IDs and telemetry |

Do not use `suply-*` colour classes, `font-display` or `.section-label` on public pages.

## Type

`type-display`, `type-h1`, `type-h2`, `type-h3`, `type-h4`, `type-h5` (headings, weight 400, tight tracking, responsive), `text-xl-body`, `text-l-body`, `text-body`. Plain `h-1…h-4` are Tailwind height utilities, not headings.

**No kicker labels.** The client does not want small uppercase "eyebrow" labels above headings, or other decorative micro-text in sections (tiny mono captions, "01 / 04" counters). `PageHero` and `SectionHeader` ignore their `eyebrow` prop, and the `eyebrow` classes are kept only for the header's mega-menu. Let the headline and the body carry a section. Functional text (form labels, buttons, table headers, legal small print, data labels in a chart) stays, in sentence case at 14px or more.

`cn()` (`src/lib/utils.ts`) knows the body sizes are font sizes; without that, tailwind-merge drops `text-l-body` next to `text-gray-60`.

Headlines are sentence case. Copy written in capitals for the old design ("THE TOOLS WEREN'T BUILT FOR YOU.") is rewritten in sentence case with the same words ("The tools weren't built for you."). Keep proper nouns and acronyms (Suply, AI, MCP, API, GDPR, SOC 2, ECHO when it's the product name).

## Layout

- `container-x` (83rem, the default) and `container-wide` (100rem, for full-bleed panels).
- `section` (6rem / 9rem vertical rhythm) and `section-sm`.
- Big rounded surfaces: `surface-panel` (2rem corners), `card` (1.5rem corners and padding).
- `media-frame` (three hairline rings around rounded media) via `<MediaFrame>`; `dark` for dark backgrounds.
- `glass` / `glass-light` for UI laid over photography; `grain` for film grain; `dot-grid` / `dot-grid-ink` textures.
- `prose-suply` for long legal or guide copy.

## Components (`src/components/site/`)

- `Layout` wraps every public page: header with mega-menus, smooth scrolling (Lenis), scroll reset on navigation, page-entry transition and footer. Pass `lang` where the page takes it as a prop.
- `PageHero` is the centred opening for inner pages (display headline that slides in word by word, intro, actions).
- `SectionHeader` is a section opening (headline, intro, action), in `left`, `center` or `split` layouts.
- `primitives.tsx`: `ButtonLink`, `Button` (variants `primary`, `primary-sm`, `signal`, `outline`, `outline-lg`, `light`, `light-lg`, `ghost`, `ghost-sm`), `SmartLink`, `Arrow`, `DiagonalArrow`, `PlusIcon`, `CheckIcon`, `Eyebrow`, `MediaFrame`, `SignalDot`, `openCal()`.
- `motion.tsx`: `Reveal` (fade and lift into view), `Stagger` + `StaggerItem`, `SplitReveal` (words slide up out of a mask, as on trustly.com), `ScrollFill` (a statement whose words fill in as it scrolls), `CountUp` (figures count up into view), `Parallax`, `ClipReveal` (media wipes in and settles), `Marquee`.
- `stripArrow()` removes a trailing "→" from copy, because buttons draw their own arrow.
- `SmoothScroll.tsx`: `setScrollLocked(true)` while a menu or dialog is open, `scrollToTarget()`. Put `data-lenis-prevent` on any scrollable overlay.

## Page patterns (from trustly.com)

- A centred hero, then wide framed media.
- A logo or carrier strip under the hero.
- A large statement paragraph that fills in word by word on scroll.
- A full-width sage band with dark translucent cards.
- Bento stat grids (grey, ink and sage cards with big numbers and imagery).
- Product cards with imagery and a round arrow button that turns on hover.
- Sticky storytelling: a numbered list on one side, a scene that changes on the other.
- Carousels with round outline arrow buttons.
- Accordions with plus/minus icons and a photo alongside.
- A centred closing call to action.

## Motion rules

- Ease out with `EASE` / `EASE_EXPO`; durations of 0.6 to 1.2s. Nothing bounces.
- Everything respects `prefers-reduced-motion` (the toolkit handles it).
- Animate on entering view, once. Loops are reserved for live, data-like motion (a sensor ping, a moving vessel, a marquee).
- Don't touch `window` or `document` during render. Pages are prerendered (see "Prerender and hydration"), so use effects.

## Homepage (`src/pages/Home.tsx`)

The order follows the live site: hero with the company-website field as its one action, the brief (`src/brief/`: an example before a website is entered, the company's brief after a lookup, or the chosen cargo), Without / With Suply (`LightsOn`), the journey (`LocationJourney` + `JourneyTrace`), the four stages (`ShipmentStory`), the pilot plan, the founders, the product marquee, the device, customer stories and the close. Sections the live site hides at the client's request (device network, AI integration, pricing, "from data to decisions", arrival report, connected record, objections) are not rendered; their components remain.

- `components/home/HeroMedia.tsx`: the framed hero photo (cross-fades, widens on scroll); `HeroTelemetry.tsx`: the floating live trace card; `WorldMap.tsx`: the animated dotted map with moving shipments (canvas, still under reduced motion).
- `components/home/SectionBoundary.tsx` wraps the AI-driven sections, so a malformed company profile costs one section, not the page.
- `PersonaliseEntry` (the website field) is designed for the dark hero photo.

## Prerender and hydration

Public routes are rendered to HTML at build time (`prerender.ts` with `entry-server.tsx`) and hydrated in the browser (`main.tsx`). The browser's first render must produce exactly the prerendered HTML, or React discards it and re-renders the page.

- Browser-only shell pieces (scroll bar, language prompt, chat, toasts) sit in `<AfterHydration>` in `App.tsx`. `entry-server.tsx` keeps matching empty `<AfterHydration />` slots so the tree has the same shape on both sides and `useId` values match. Change one file, change the other.
- Read `localStorage`, `window` and the clock in effects, never in render or in `useState` initialisers.
- Give compact `Intl.NumberFormat` currency formats `minimumFractionDigits: 0`: without it Node writes "$12.0K" where browsers write "$12K".
- To see readable hydration errors, build with `--mode development --minify false` (client and SSR) and open the prerendered page.

## CSS cascade layers

`src/main.tsx` imports `index.css` before anything else. Cascade-layer order is fixed by the first `@layer` a browser sees, so a component stylesheet that declares `@layer components` and loads first would put components below base and unstyle the site. Component CSS files should be unlayered, or loaded after `index.css`.

## Local development

- `API_PROXY_TARGET=http://localhost:8080 pnpm run dev` sends `/api` to a locally running api-server (the company lookup, forms).

## Bilingual

The home page copy is in `src/i18n/translations.ts` (`es` is typed `typeof en`). Several pages take a `lang` prop. Every copy change needs both languages.

## Adding a page

Add the route to `App.tsx` (above the `/:slug` catch-all), to `entry-server.tsx` (or the prerendered file has an empty body), to `routeMeta.ts` and to `public/sitemap.xml`, and add it to `src/content/nav.ts` if it belongs in the menus.
