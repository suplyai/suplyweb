/**
 * A rich, sharp picture of the visitor's product for the background of
 * their tailored page. One picture per product, made once with OpenAI's image
 * model the first time any visitor needs it, then kept in the database and
 * served to everyone. The prompt names only the product: nothing about the
 * company or the visitor goes into it.
 *
 * Without an OpenAI key, or if a picture can't be made, the page keeps its
 * standard background.
 */
import { COMMODITY_IDS, type CommodityId } from "./company-research/schema";
import { loadBackdrop, saveBackdrop } from "./company-store";
import { generateImage, openAiConfigured } from "./openai";

/** Bump to make every picture again (for example after changing the prompt). The website asks for this version too. */
export const BACKDROP_VERSION = 2;

const SUBJECT: Record<Exclude<CommodityId, "other">, string> = {
  bananas: "bananas",
  pineapples: "pineapples",
  avocados: "ripe avocados",
  mangoes: "mangoes",
  citrus: "oranges, lemons and limes",
  grapes: "bunches of table grapes",
  berries: "fresh blueberries",
  cherries: "dark red cherries",
  apples_pears: "apples and pears",
  vegetables: "fresh green vegetables such as asparagus and broccoli",
  flowers: "cut roses and fresh flowers",
  shrimp: "shrimp",
  fish: "fresh whole fish on crushed ice",
  meat: "chilled cuts of beef",
  dairy: "wheels of cheese",
  pharma: "small glass medicine vials",
};

export function isBackdropSubject(id: string): id is Exclude<CommodityId, "other"> {
  return id !== "other" && (COMMODITY_IDS as readonly string[]).includes(id);
}

function prompt(subject: string): string {
  return (
    `A sharp, high-resolution close-up photograph of ${subject}, filling the frame and instantly recognisable, ` +
    "with true, rich natural colour and fine surface detail. Moody, premium lighting: a warm key light from one upper corner falling off into deep shadow, " +
    "dark background, cinematic depth. Natural contrast, with the middle of the frame a little darker so white text on top stays readable. " +
    "Photographic, not illustrated. No text, no logos, no people, no hands, no labels or packaging."
  );
}

type Picture = { bytes: Buffer; mime: string };
const memory = new Map<string, Picture>();
const making = new Map<string, Promise<Picture | null>>();
/** After a failure, wait before trying that product again. */
const failedAt = new Map<string, number>();
const RETRY_AFTER_MS = 15 * 60_000;

export function backdropsEnabled(): boolean {
  return openAiConfigured() && process.env.PERSONAL_BACKDROPS !== "off";
}

/** The picture for a product: from memory, then the database, then made fresh (once, however many visitors ask at the same time). */
export async function getBackdrop(id: Exclude<CommodityId, "other">, log?: { warn: (o: object, m: string) => void }): Promise<Picture | null> {
  const key = `${id}:${BACKDROP_VERSION}`;
  const cached = memory.get(key);
  if (cached) return cached;
  const stored = await loadBackdrop(id, BACKDROP_VERSION);
  if (stored) {
    memory.set(key, stored);
    return stored;
  }
  if (!backdropsEnabled()) return null;
  if (Date.now() - (failedAt.get(key) ?? 0) < RETRY_AFTER_MS) return null;
  let job = making.get(key);
  if (!job) {
    job = generateImage({ prompt: prompt(SUBJECT[id]), size: "1536x1024", quality: "medium", format: "webp" })
      .then(async (image) => {
        const picture = { bytes: image.bytes, mime: image.mime };
        memory.set(key, picture);
        await saveBackdrop(id, BACKDROP_VERSION, image);
        return picture;
      })
      .catch((err: unknown) => {
        failedAt.set(key, Date.now());
        log?.warn({ err: err instanceof Error ? err.message : String(err), commodity: id }, "backdrop: could not make picture");
        return null;
      })
      .finally(() => making.delete(key));
    making.set(key, job);
  }
  return job;
}
