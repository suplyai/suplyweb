import { cn } from "@/lib/utils";

type Item = { label: string; img?: string };

// ─── Row 1 scrolls LEFT ───────────────────────────────────────────────────────
// Images to source: Bananas, Cherries, Roses, Salmon
const row1: Item[] = [
  { label: "Bananas",    img: "/banana.jpg"   },
  { label: "Avocados" },
  { label: "Blueberries" },
  { label: "Cherries",   img: "/cherry.png"   },
  { label: "Grapes" },
  { label: "Mangoes" },
  { label: "Citrus",     img: "/citrus.png"   },
  { label: "Kiwifruit" },
  { label: "Pineapples" },
  { label: "Roses",      img: "/roses.jpg"    },
  { label: "Cut flowers" },
  { label: "Plants", img: "/plants.webp" },
  { label: "Asparagus" },
  { label: "Salmon",     img: "/salmon.jpg"   },
  { label: "Tuna" },
];

// ─── Row 2 scrolls RIGHT ──────────────────────────────────────────────────────
// Images to source: Shrimp, Lobster, Orchids, Wine
const row2: Item[] = [
  { label: "Shrimp",         img: "/shrimp1.webp"  },
  { label: "Crab" },
  { label: "Squid" },
  { label: "Lobster",        img: "/lobster.png"  },
  { label: "Caviar" },
  { label: "Beef" },
  { label: "Pork" },
  { label: "Orchids",        img: "/orchids.png"  },
  { label: "Seedlings" },
  { label: "Biologics" },
  { label: "Vaccines" },
  { label: "Insulin" },
  { label: "Collagen" },
  { label: "Poultry" },
  { label: "Lamb" },
  { label: "Wine",           img: "/wine1.png"    },
  { label: "Specialty cheese" },
];

const FADE = "linear-gradient(to right, transparent, #000 7%, #000 93%, transparent)";
const TILE = "relative mx-1.5 h-[9.5rem] shrink-0 overflow-hidden rounded-[1.25rem] md:mx-2 md:h-[13rem] md:rounded-[1.5rem]";

function Card({ item, tone }: { item: Item; tone: number }) {
  if (item.img) {
    return (
      <li className={cn(TILE, "group/item w-[8rem] bg-gray-10 md:w-[11rem]")}>
        <img
          src={item.img}
          alt={item.label}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-brand group-hover/item:scale-[1.06]"
        />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/55 to-transparent" />
        <span className="absolute bottom-3 left-3 text-[0.9375rem] font-medium tracking-[-0.01em] text-white md:bottom-4 md:left-4 md:text-base">
          {item.label}
        </span>
      </li>
    );
  }
  return (
    <li
      className={cn(
        TILE,
        "flex min-w-[8rem] flex-col justify-between p-4 md:min-w-[11rem] md:p-5",
        tone % 3 === 1 ? "bg-sage-10" : "bg-gray-5",
      )}
    >
      <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", tone % 3 === 1 ? "bg-sage-40" : "bg-gray-30")} />
      <span className="whitespace-nowrap text-[1.375rem] leading-none tracking-[-0.03em] md:text-[1.875rem]">{item.label}</span>
    </li>
  );
}

function MarqueeTrack({ items, reverse = false, duration }: { items: Item[]; reverse?: boolean; duration: number }) {
  let textIndex = 0;
  const cards = items.map((item, i) => <Card key={i} item={item} tone={item.img ? 0 : textIndex++} />);
  return (
    <div className="overflow-hidden" style={{ maskImage: FADE, WebkitMaskImage: FADE }}>
      <div
        className={cn(
          "flex w-max will-change-transform group-hover/marquee:[animation-play-state:paused]",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
        style={{ animationDuration: `${duration}s` }}
      >
        <ul className="flex shrink-0 items-center" aria-hidden>
          {cards}
        </ul>
        <ul className="flex shrink-0 items-center" aria-hidden>
          {cards}
        </ul>
      </div>
    </div>
  );
}

/** The cargo Suply protects: two rows of photo and name cards drifting in opposite directions. */
export function ProductMarquee() {
  return (
    <section className="group/marquee select-none overflow-hidden bg-white py-16 md:py-24">
      <div className="flex flex-col gap-3 md:gap-4">
        <MarqueeTrack items={row1} duration={95} />
        <MarqueeTrack items={row2} reverse duration={85} />
      </div>
    </section>
  );
}
