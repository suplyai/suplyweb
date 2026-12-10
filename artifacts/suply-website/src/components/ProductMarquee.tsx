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

function MarqueeTrack({ items, reverse = false }: { items: Item[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="flex overflow-hidden">
      <ul
        className={reverse ? "marquee-track marquee-reverse" : "marquee-track marquee-forward"}
        aria-hidden
      >
        {doubled.map((item, i) => (
          <li key={i} className="marquee-item">
            {item.img ? (
              <img
                src={item.img}
                alt={item.label}
                className="marquee-thumb"
              />
            ) : (
              <span className="marquee-dot" aria-hidden>·</span>
            )}
            <span className="marquee-label">{item.label.toUpperCase()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProductMarquee() {
  return (
    <section className="marquee-section">
      <MarqueeTrack items={row1} />
      <MarqueeTrack items={row2} reverse />
    </section>
  );
}
