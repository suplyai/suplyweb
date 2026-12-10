import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Layout, stripArrow } from "@/components/site/Layout";
import { MediaFrame } from "@/components/site/primitives";
import { ClipReveal, EASE_EXPO, SplitReveal } from "@/components/site/motion";
import { AppIcon, LangSegmented, QrGlyph, StoreButton, StoreRow } from "@/components/app-support/AppSupport";
import { cn } from "@/lib/utils";

const APK_URL = "/echo-android-latest.apk";
const PLAY_URL = "https://play.google.com/store/apps/details?id=app.suply.echoair";
const IOS_URL = "https://apps.apple.com/app/id6768947069";
const IOS_URL_NATIVE = "itms-apps://itunes.apple.com/app/id6768947069";
const INSTALL_PAGE = "/install/android";

// ─── i18n ────────────────────────────────────────────────────────────────────

type Lang = "en" | "es" | "zh" | "ja";

const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "es", label: "ES" },
  { code: "zh", label: "中文" },
  { code: "ja", label: "日本語" },
];

const T = {
  en: {
    tagline: "Cold chain intelligence.",
    getOnPlay: "GET IT ON",
    googlePlay: "Google Play",
    free: "Free · Android 9+",
    comingTo: "COMING TO THE",
    downloadOn: "DOWNLOAD ON THE",
    appStore: "App Store",
    notifyMe: "Notify me when it's live →",
    downloadLabel: "DOWNLOAD",
    echoForAndroid: "Suply Echo for Android",
    apkMeta: "Direct APK · v1.7.0 · ~16 MB",
    chinaIosTitle: "China App Store — coming soon",
    chinaIosBody:
      "Echo for iOS is not yet available on the China App Store. Get in touch and we'll keep you updated.",
    getInTouch: "Get in touch →",
    desktopPrompt:
      "Scan the QR sticker on your cargo with your phone camera to open this page.",
    cantAccessPlay: "Can't access Google Play? Download APK directly",
    otherOptions: "Other download options",
    hideOptions: "Hide options",
    appStoreRow: "iPhone & iPad",
    playRow: "Android — recommended",
    apkRowDefault: "Can't access Google Play? Download directly",
    apkRowChina: "Mainland China — recommended",
    privacy: "Privacy",
    trust: "Trust",
  },
  es: {
    tagline: "Inteligencia para la cadena de frío.",
    getOnPlay: "DISPONIBLE EN",
    googlePlay: "Google Play",
    free: "Gratis · Android 9+",
    comingTo: "PRÓXIMAMENTE EN",
    downloadOn: "DESCARGAR EN",
    appStore: "App Store",
    notifyMe: "Avísenme cuando esté disponible →",
    downloadLabel: "DESCARGAR",
    echoForAndroid: "Suply Echo para Android",
    apkMeta: "APK directo · v1.7.0 · ~16 MB",
    chinaIosTitle: "App Store China — próximamente",
    chinaIosBody:
      "Echo para iOS aún no está disponible en la App Store de China. Contáctenos y le mantendremos informado.",
    getInTouch: "Contáctenos →",
    desktopPrompt:
      "Escanee la etiqueta QR del envío con la cámara de su teléfono para abrir esta página.",
    cantAccessPlay: "¿Sin acceso a Google Play? Descargue el APK directamente",
    otherOptions: "Otras opciones de descarga",
    hideOptions: "Ocultar opciones",
    appStoreRow: "iPhone y iPad",
    playRow: "Android — recomendado",
    apkRowDefault: "¿Sin acceso a Google Play? Descargue directamente",
    apkRowChina: "China continental — recomendado",
    privacy: "Privacidad",
    trust: "Confianza",
  },
  zh: {
    tagline: "冷链智能监控。",
    getOnPlay: "下载自",
    googlePlay: "Google Play",
    free: "免费 · Android 9+",
    comingTo: "即将登陆",
    downloadOn: "下载自",
    appStore: "App Store",
    notifyMe: "上线时通知我 →",
    downloadLabel: "下载",
    echoForAndroid: "Suply Echo 安卓版",
    apkMeta: "直接安装包 · v1.7.0 · 约 16 MB",
    chinaIosTitle: "中国区 App Store — 即将上线",
    chinaIosBody:
      "Echo iOS 版暂未在中国区 App Store 上架。请联系我们，我们将及时通知您。",
    getInTouch: "联系我们 →",
    desktopPrompt: "请用手机摄像头扫描货物上的二维码贴纸以打开此页面。",
    cantAccessPlay: "无法访问 Google Play？直接下载安装包",
    otherOptions: "其他下载方式",
    hideOptions: "收起",
    appStoreRow: "iPhone 和 iPad",
    playRow: "安卓 — 推荐",
    apkRowDefault: "无法访问 Google Play？直接下载",
    apkRowChina: "中国大陆 — 推荐",
    privacy: "隐私政策",
    trust: "信任中心",
  },
  ja: {
    tagline: "コールドチェーン・インテリジェンス。",
    getOnPlay: "ダウンロード",
    googlePlay: "Google Play",
    free: "無料 · Android 9以上",
    comingTo: "近日公開",
    downloadOn: "ダウンロード",
    appStore: "App Store",
    notifyMe: "公開時に通知する →",
    downloadLabel: "ダウンロード",
    echoForAndroid: "Suply Echo（Android版）",
    apkMeta: "直接APK · v1.7.0 · 約16 MB",
    chinaIosTitle: "中国App Store — 近日対応予定",
    chinaIosBody:
      "Echo iOSは現在、中国App Storeには登録されていません。お問い合わせいただければ、最新情報をお知らせします。",
    getInTouch: "お問い合わせ →",
    desktopPrompt:
      "スマートフォンのカメラで貨物のQRシールを読み取ると、このページが開きます。",
    cantAccessPlay: "Google Playにアクセスできませんか？APKを直接ダウンロード",
    otherOptions: "他のダウンロード方法",
    hideOptions: "非表示にする",
    appStoreRow: "iPhone・iPad",
    playRow: "Android — おすすめ",
    apkRowDefault: "Google Playにアクセスできない場合は直接ダウンロード",
    apkRowChina: "中国本土 — おすすめ",
    privacy: "プライバシー",
    trust: "トラスト",
  },
} satisfies Record<Lang, Record<string, string>>;

// Country → language mapping
const COUNTRY_LANG: Record<string, Lang> = {
  CN: "zh", TW: "zh", HK: "zh", MO: "zh", SG: "zh",
  JP: "ja",
  ES: "es", MX: "es", AR: "es", CO: "es", PE: "es", CL: "es",
  VE: "es", EC: "es", GT: "es", CU: "es", BO: "es", DO: "es",
  HN: "es", PY: "es", SV: "es", NI: "es", CR: "es", PA: "es",
  UY: "es", GQ: "es",
};

const TZ_LANG: Record<string, Lang> = {
  "Asia/Shanghai": "zh", "Asia/Chongqing": "zh", "Asia/Harbin": "zh",
  "Asia/Urumqi": "zh", "Asia/Kashgar": "zh", "Asia/Hong_Kong": "zh",
  "Asia/Taipei": "zh", "Asia/Macau": "zh", "Asia/Singapore": "zh",
  "Asia/Tokyo": "ja", "Asia/Osaka": "ja",
};

const CHINA_TZS = new Set([
  "Asia/Shanghai", "Asia/Chongqing", "Asia/Harbin", "Asia/Urumqi", "Asia/Kashgar",
]);

// ─── Types ───────────────────────────────────────────────────────────────────

type UA = "ios" | "android" | "desktop";
type Platform = "detecting" | "ios" | "android" | "china-android" | "china-ios" | "desktop";

function detectUA(): UA {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function PrimaryBtn({ href, icon, top, label, disabled = false, onClick }: {
  href?: string; icon: React.ReactNode; top: string; label: string;
  disabled?: boolean; onClick?: () => void;
}) {
  return (
    <StoreButton
      href={disabled ? undefined : href}
      onClick={onClick}
      icon={icon}
      top={top}
      label={label}
      disabled={disabled}
      newTab
      outbound
    />
  );
}

function DownloadOptions({ isChina, t }: { isChina: boolean; t: typeof T.en }) {
  const [open, setOpen] = useState(true);
  const reduced = useReducedMotion();
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls="scan-download-options"
        className="mx-auto flex h-11 items-center gap-2 rounded-full px-4 text-[0.875rem] text-gray-60 transition-colors duration-300 hover:bg-gray-5 hover:text-ink lg:mx-0"
      >
        {open ? t.hideOptions : t.otherOptions}
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-500 ease-brand", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="scan-download-options"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_EXPO }}
            className="overflow-hidden"
          >
            <div className="mt-2 divide-y divide-gray-10 overflow-hidden rounded-[1.25rem] border border-gray-20 bg-white">
              {/* App Store */}
              <StoreRow
                href={IOS_URL_NATIVE}
                img="/Apple_logo_white.svg.png"
                imgAlt="Apple"
                imgClassName="h-5 w-4"
                imgStyle={{ filter: "brightness(0)" }}
                title="App Store"
                sub={t.appStoreRow}
              />
              {/* Google Play */}
              <StoreRow
                href={PLAY_URL}
                newTab
                img="/Google_Play_2022_icon.svg.png"
                imgAlt="Google Play"
                title="Google Play"
                sub={t.playRow}
              />
              {/* Direct APK */}
              <StoreRow
                href={INSTALL_PAGE}
                img="/apk.png"
                imgAlt="APK"
                title="Android APK"
                sub={isChina ? t.apkRowChina : t.apkRowDefault}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Language switcher ───────────────────────────────────────────────────────

const HTML_LANG: Record<Lang, string> = { en: "en", es: "es", zh: "zh", ja: "ja" };

function LangSwitcher({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <LangSegmented
      value={lang}
      onChange={onChange}
      options={LANGS.map(({ code, label }) => ({ code, label, htmlLang: HTML_LANG[code] }))}
    />
  );
}

/** The small line under a store button (price, version, size). */
function Meta({ children }: { children: React.ReactNode }) {
  return <p className="tabular text-center text-[0.875rem] text-gray-50 lg:pl-6 lg:text-left">{children}</p>;
}

function Detecting() {
  return (
    <div aria-busy="true" className="flex w-full flex-col items-center gap-3">
      <span className="block h-[4.5rem] w-full animate-pulse rounded-full bg-gray-5 motion-reduce:animate-none" />
      <span className="block h-3 w-28 animate-pulse rounded-full bg-gray-5 motion-reduce:animate-none" />
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ScanPage() {
  const [platform, setPlatform] = useState<Platform>("detecting");
  const [lang, setLang] = useState<Lang>("en");
  const [langDetected, setLangDetected] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const ua = detectUA();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const tzChina = CHINA_TZS.has(tz);
    const tzLang = TZ_LANG[tz] ?? null;

    const resolve = (country: string) => {
      const isChina = country === "CN" || tzChina;
      if (isChina && ua === "android") setPlatform("china-android");
      else if (isChina && ua === "ios") setPlatform("china-ios");
      else setPlatform(ua);

      // Language: country takes priority, then timezone, then English
      const detectedLang = COUNTRY_LANG[country] ?? tzLang ?? "en";
      setLang(detectedLang);
      setLangDetected(true);
    };

    fetch("/api/echo/geo")
      .then(r => r.json())
      .then(({ country }) => resolve(country ?? ""))
      .catch(() => {
        resolve(tzChina ? "CN" : "");
        if (!langDetected && tzLang) setLang(tzLang);
      });
  }, []);

  const t = T[lang];
  const isChina = platform === "china-android" || platform === "china-ios";
  const fade = reduced
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0 } } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_EXPO } },
        exit: { opacity: 0, y: -6, transition: { duration: 0.2 } },
      };

  return (
    <Layout lang={lang === "es" ? "es" : "en"}>
      <Helmet>
        <title>Download Suply Echo — Cold Chain Intelligence App</title>
        <meta name="description" content="Download the Suply Echo app for Android or iOS. Scan shipment QR codes, collect cold chain data over Bluetooth, and send instant arrival reports." />
        <link rel="canonical" href="https://suply.co/scan" />
        <meta property="og:title" content="Suply Echo — Cold Chain Intelligence App" />
        <meta property="og:description" content="Scan QR codes, collect temperature data over Bluetooth, and send arrival reports. Available on Android and iOS." />
        <meta property="og:url" content="https://suply.co/scan" />
        <meta name="twitter:title" content="Suply Echo — Cold Chain Intelligence App" />
        <meta name="twitter:description" content="Scan QR codes, collect temperature data over Bluetooth, and send arrival reports." />
      </Helmet>

      <section className="relative overflow-hidden">
        <div className="container-x grid items-center gap-14 pb-16 pt-8 md:pb-24 md:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-28 lg:pt-16">
          {/* Identity and download */}
          <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left xl:col-span-5">
            <LangSwitcher lang={lang} onChange={setLang} />

            <AppIcon className="mt-10 md:mt-12" />
            <SplitReveal as="h1" trigger="mount" text="Echo" className="type-display mt-7" />
            <p
              lang={HTML_LANG[lang]}
              className="text-xl-body mt-4 text-gray-60"
            >
              {t.tagline}
            </p>

            {/* CTA */}
            <div className="mt-10 w-full max-w-[26rem] lg:max-w-[32rem]" lang={HTML_LANG[lang]}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={platform} {...fade} className="flex w-full flex-col items-center gap-3 lg:items-start">
                  {/* Detecting */}
                  {platform === "detecting" && <Detecting />}

                  {/* Android → Google Play */}
                  {platform === "android" && (
                    <>
                      <PrimaryBtn
                        href={PLAY_URL}
                        icon={<img src="/Google_Play_2022_icon.svg.png" alt="" className="h-5 w-5 object-contain" />}
                        top={t.getOnPlay}
                        label={t.googlePlay}
                      />
                      <Meta>{t.free}</Meta>
                      <div className="mt-4 w-full">
                        <DownloadOptions isChina={false} t={t} />
                      </div>
                    </>
                  )}

                  {/* iOS → App Store */}
                  {platform === "ios" && (
                    <>
                      {IOS_URL ? (
                        <PrimaryBtn
                          href={IOS_URL_NATIVE}
                          icon={<img src="/Apple_logo_white.svg.png" alt="" className="h-5 w-4 object-contain" />}
                          top={t.downloadOn}
                          label={t.appStore}
                        />
                      ) : (
                        <>
                          <PrimaryBtn
                            disabled
                            icon={<img src="/Apple_logo_white.svg.png" alt="" className="h-5 w-4 object-contain" style={{ filter: "brightness(0) opacity(0.3)" }} />}
                            top={t.comingTo}
                            label={t.appStore}
                          />
                          <a
                            href={`mailto:hello@suply.ai?subject=Echo%20iOS%20early%20access`}
                            className="link-underline text-[0.9375rem] text-gray-60 hover:text-ink"
                          >
                            {stripArrow(t.notifyMe)}
                          </a>
                        </>
                      )}
                      <div className="mt-4 w-full">
                        <DownloadOptions isChina={false} t={t} />
                      </div>
                    </>
                  )}

                  {/* China + Android → install page */}
                  {platform === "china-android" && (
                    <>
                      <StoreButton
                        href={INSTALL_PAGE}
                        icon={<img src="/apk.png" alt="" className="h-6 w-6 object-contain" />}
                        top={t.downloadLabel}
                        label={t.echoForAndroid}
                      />
                      <Meta>{t.apkMeta}</Meta>
                      <div className="mt-4 w-full">
                        <DownloadOptions isChina={true} t={t} />
                      </div>
                    </>
                  )}

                  {/* China + iOS → App Store (international) */}
                  {platform === "china-ios" && (
                    <>
                      <PrimaryBtn
                        href={IOS_URL_NATIVE}
                        icon={<img src="/Apple_logo_white.svg.png" alt="" className="h-5 w-4 object-contain" />}
                        top={t.downloadOn}
                        label={t.appStore}
                      />
                      <div className="mt-4 w-full">
                        <DownloadOptions isChina={true} t={t} />
                      </div>
                    </>
                  )}

                  {/* Desktop */}
                  {platform === "desktop" && (
                    <>
                      <div className="flex w-full items-center gap-4 rounded-[1.25rem] bg-gray-5 p-4 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink">
                          <QrGlyph />
                        </span>
                        <p className="text-[0.9375rem] leading-snug text-gray-70">{t.desktopPrompt}</p>
                      </div>
                      <div className="mt-1 grid w-full gap-3 sm:grid-cols-2">
                        <StoreButton
                          href={PLAY_URL}
                          newTab
                          outbound
                          size="md"
                          icon={<img src="/Google_Play_2022_icon.svg.png" alt="" className="h-[1.125rem] w-[1.125rem] object-contain" />}
                          top={t.getOnPlay}
                          label="Google Play"
                        />
                        <StoreButton
                          href={IOS_URL}
                          newTab
                          outbound
                          size="md"
                          icon={<img src="/Apple_logo_white.svg.png" alt="" className="h-[1.125rem] w-[1.125rem] object-contain" />}
                          top={t.downloadOn}
                          label="App Store"
                        />
                      </div>
                      <a
                        href={INSTALL_PAGE}
                        className="link-underline mt-2 inline-flex min-h-11 items-center text-[0.875rem] text-gray-60 hover:text-ink"
                      >
                        {t.cantAccessPlay}
                      </a>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <nav
              aria-label="Support"
              lang={HTML_LANG[lang]}
              className="mt-10 flex items-center justify-center gap-1 text-[0.875rem] text-gray-50 lg:justify-start"
            >
              <a href="/privacy" className="inline-flex min-h-11 items-center rounded-full px-3 transition-colors hover:bg-gray-5 hover:text-ink lg:-ml-3">{t.privacy}</a>
              <span aria-hidden className="text-gray-30">·</span>
              <a href="/trust" className="inline-flex min-h-11 items-center rounded-full px-3 transition-colors hover:bg-gray-5 hover:text-ink">{t.trust}</a>
              <span aria-hidden className="text-gray-30">·</span>
              <a href="mailto:hello@suply.ai" className="inline-flex min-h-11 items-center rounded-full px-3 transition-colors hover:bg-gray-5 hover:text-ink">Support</a>
            </nav>
          </div>

          {/* Scene: reading devices at the container door */}
          <div className="lg:col-span-6 xl:col-span-7">
            <ClipReveal className="rounded-[2rem] max-md:rounded-[1.25rem]">
              <MediaFrame innerClassName="aspect-[1402/1122] bg-gray-10">
                <img
                  src="/portwork_scan.webp"
                  alt=""
                  width={1402}
                  height={1122}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {/* The device on the pallet, transmitting to the phone. */}
                <span aria-hidden className="absolute left-[15.5%] top-[61.5%] -translate-x-1/2 -translate-y-1/2">
                  <span className="relative flex h-3.5 w-3.5">
                    <span className="absolute inset-0 animate-ping-slow rounded-full bg-signal" />
                    <span className="relative h-3.5 w-3.5 rounded-full border-2 border-white bg-signal" />
                  </span>
                </span>
              </MediaFrame>
            </ClipReveal>
          </div>
        </div>
      </section>
    </Layout>
  );
}
