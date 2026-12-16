/**
 * The site's language for this visitor, remembered in their own browser only.
 *
 * An explicit choice (the EN/ES switch, "View in English", closing the notice)
 * always wins. "auto" is what the site picked for them: Spanish when their
 * browser ranks Spanish above English, or when they are in a Spanish-speaking
 * country (told by the device's time zone at once, or by their IP address once
 * our server answers). Nothing here runs for search-engine crawlers, so both
 * languages stay indexed under their own addresses.
 *
 * Kept free of React and of other imports: vite.config.ts reads it to inline
 * EARLY_LANG_SCRIPT, which switches before the page is drawn.
 */
export type SiteLang = "en" | "es";
export interface LangPref {
  lang: SiteLang;
  by: "choice" | "auto";
}

export const LANG_PREF_KEY = "suply-lang-v1";
/** The old Spanish offer's answer ("accepted" / "dismissed"): read as a choice, never written. */
export const OLD_BANNER_KEY = "suply-lang-banner-v1";
/** Set for this tab when the site switched to Spanish for the visitor: shows the notice once. */
export const SWITCHED_KEY = "suply-lang-switched";

/** English pages with a Spanish version at /es + path. The assessment switches with ?lang=es. */
export const SPANISH_PATHS = [
  "/",
  "/how-it-works",
  "/faq",
  "/stay-connected",
  "/data-loggers-vs-cold-chain-intelligence",
  "/outcomes",
  "/devices",
  "/el-nino",
  "/pilot/10",
  "/pilot/5",
  "/pilot/2",
];

/**
 * The time zones of the Spanish-speaking countries (as in countryHint's SPANISH): a
 * device set to one of them is very likely there. Argentina's zones all start
 * America/Argentina/, and are matched by that.
 */
export const SPANISH_ZONES = [
  // Spain
  "Europe/Madrid", "Africa/Ceuta", "Atlantic/Canary",
  // Mexico
  "America/Mexico_City", "America/Cancun", "America/Merida", "America/Monterrey", "America/Matamoros", "America/Chihuahua",
  "America/Ciudad_Juarez", "America/Ojinaga", "America/Mazatlan", "America/Bahia_Banderas", "America/Hermosillo", "America/Tijuana",
  "America/Ensenada", "America/Santa_Isabel",
  // Central America and the Caribbean
  "America/Guatemala", "America/El_Salvador", "America/Tegucigalpa", "America/Managua", "America/Costa_Rica", "America/Panama",
  "America/Havana", "America/Santo_Domingo", "America/Puerto_Rico",
  // South America
  "America/Bogota", "America/Caracas", "America/Guayaquil", "Pacific/Galapagos", "America/Lima", "America/La_Paz",
  "America/Santiago", "America/Punta_Arenas", "Pacific/Easter", "America/Buenos_Aires", "America/Cordoba", "America/Mendoza",
  "America/Catamarca", "America/Jujuy", "America/Rosario", "America/Asuncion", "America/Montevideo",
  // Equatorial Guinea
  "Africa/Malabo",
];

const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headless/i;

const clean = (path: string) => path.replace(/\/+$/, "") || "/";

export function isSpanishPage(path: string, search: string): boolean {
  const p = clean(path);
  if (p === "/assessment") return new URLSearchParams(search).get("lang") === "es";
  return p === "/es" || p.startsWith("/es/");
}

/** The same page in the other language (path and query), or null when it has none. */
export function counterpart(path: string, search: string, to: SiteLang): string | null {
  const p = clean(path);
  if (p === "/assessment") {
    const params = new URLSearchParams(search);
    if (to === "es") params.set("lang", "es");
    else params.delete("lang");
    const q = params.toString();
    return `/assessment${q ? `?${q}` : ""}`;
  }
  if (to === "es") {
    if (!SPANISH_PATHS.includes(p)) return null;
    return (p === "/" ? "/es" : `/es${p}`) + search;
  }
  if (p !== "/es" && !p.startsWith("/es/")) return null;
  const en = p === "/es" ? "/" : p.slice(3);
  return SPANISH_PATHS.includes(en) ? en + search : null;
}

export function isBot(): boolean {
  if (typeof navigator === "undefined") return true;
  return Boolean(navigator.webdriver) || BOT_RE.test(navigator.userAgent ?? "");
}

/**
 * The browser ranks Spanish (es, es-EC, es-419…) above English: first of all, or
 * after a language the site doesn't have, as a Catalan, Galician or Portuguese
 * speaker's browser often does. English first keeps English.
 */
export function browserPrefersSpanish(): boolean {
  if (typeof navigator === "undefined") return false;
  const list = navigator.languages?.length ? navigator.languages : [navigator.language ?? ""];
  for (const tag of list) {
    const base = tag.toLowerCase().split(/[-_]/)[0];
    if (base === "es") return true;
    if (base === "en") return false;
  }
  return false;
}

/** The device's time zone is in a Spanish-speaking country. */
export function inSpanishZone(): boolean {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    return zone.startsWith("America/Argentina/") || SPANISH_ZONES.includes(zone);
  } catch {
    return false;
  }
}

export function readPref(): LangPref | null {
  try {
    const raw = JSON.parse(localStorage.getItem(LANG_PREF_KEY) ?? "null") as LangPref | null;
    if (raw && (raw.lang === "en" || raw.lang === "es")) return { lang: raw.lang, by: raw.by === "auto" ? "auto" : "choice" };
    const old = localStorage.getItem(OLD_BANNER_KEY);
    if (old === "accepted") return { lang: "es", by: "choice" };
    if (old === "dismissed") return { lang: "en", by: "choice" };
  } catch {
    // Storage blocked: behave as a first visit.
  }
  return null;
}

function save(pref: LangPref) {
  try {
    localStorage.setItem(LANG_PREF_KEY, JSON.stringify(pref));
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}

/** The visitor picked a language: remember it, and stop offering the other one. */
export function chooseLang(lang: SiteLang) {
  save({ lang, by: "choice" });
  try {
    sessionStorage.removeItem(SWITCHED_KEY);
  } catch {
    // ignore
  }
}

/** The site switched to Spanish for the visitor: remember it, and show the notice on this tab. */
export function autoSwitchedToSpanish() {
  save({ lang: "es", by: "auto" });
  try {
    sessionStorage.setItem(SWITCHED_KEY, "1");
  } catch {
    // ignore
  }
}

export function wasAutoSwitched(): boolean {
  try {
    return sessionStorage.getItem(SWITCHED_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Runs in <head> before anything is drawn: a stored language, a browser that ranks
 * Spanish above English, or a time zone in a Spanish-speaking country, moves an
 * English page to its Spanish version at once. Same rules as above, as plain script.
 */
export function earlyLangScript(base: string): string {
  const b = base.endsWith("/") ? base.slice(0, -1) : base;
  return `(function(){try{
var K=${JSON.stringify(LANG_PREF_KEY)},O=${JSON.stringify(OLD_BANNER_KEY)},S=${JSON.stringify(SWITCHED_KEY)},P=${JSON.stringify(SPANISH_PATHS)},Z=${JSON.stringify(SPANISH_ZONES)},B=${JSON.stringify(b)};
var n=navigator;if(n.webdriver||${BOT_RE.toString()}.test(n.userAgent||""))return;
var p=location.pathname;if(B&&p.indexOf(B)===0)p=p.slice(B.length);p=p.replace(/\\/+$/,"")||"/";
if(p==="/es"||p.indexOf("/es/")===0)return;
var pref=null;try{pref=JSON.parse(localStorage.getItem(K)||"null")}catch(e){}
if(!pref){var o=localStorage.getItem(O);if(o==="accepted")pref={lang:"es"};else if(o==="dismissed")pref={lang:"en"};}
var auto=function(){var l=(n.languages&&n.languages.length)?n.languages:[n.language||""];
for(var i=0;i<l.length;i++){var g=String(l[i]).toLowerCase().split(/[-_]/)[0];if(g==="es")return "es";if(g==="en")break;}
var z="";try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
return(z.indexOf("America/Argentina/")===0||Z.indexOf(z)>=0)?"es":"en";};
if((pref?pref.lang:auto())!=="es")return;
var q=location.search,t=null;
if(p==="/assessment"){if(!/[?&]lang=/.test(q))t="/assessment"+(q?q+"&":"?")+"lang=es";}
else if(P.indexOf(p)>=0)t=(p==="/"?"/es/":"/es"+p+"/")+q;
if(!t)return;
if(!pref){localStorage.setItem(K,JSON.stringify({lang:"es",by:"auto"}));sessionStorage.setItem(S,"1");}
document.documentElement.style.visibility="hidden";
location.replace(B+t+location.hash);
}catch(e){}})();`;
}
