import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";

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
  const cls = `w-full flex items-center gap-3 rounded-[16px] px-5 py-4 transition-colors active:scale-[0.98] ${
    disabled
      ? "bg-suply-black/6 border border-suply-black/10 cursor-not-allowed"
      : "bg-suply-black hover:bg-suply-black/85"
  }`;
  const inner = (
    <>
      <span className="flex-shrink-0">{icon}</span>
      <span className="flex flex-col items-start">
        <span className={`font-sans text-[10px] leading-none mb-0.5 ${disabled ? "text-suply-black/30" : "text-suply-white/55"}`}>{top}</span>
        <span className={`font-sans font-semibold text-[17px] leading-none ${disabled ? "text-suply-black/30" : "text-suply-white"}`}>{label}</span>
      </span>
    </>
  );
  if (disabled || !href) return <div className={cls}>{inner}</div>;
  if (onClick) return <button onClick={onClick} className={cls}>{inner}</button>;
  return <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>;
}

function DownloadOptions({ isChina, t }: { isChina: boolean; t: typeof T.en }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-full mt-2">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-center font-sans text-[13px] text-suply-black/50 hover:text-suply-black/70 transition-colors py-2 font-medium"
      >
        {open ? `${t.hideOptions} ↑` : `${t.otherOptions} ↓`}
      </button>
      {open && (
        <div className="mt-1 border border-suply-black/[0.08] rounded-[14px] overflow-hidden divide-y divide-suply-black/[0.06]">
          {/* App Store */}
          <a
            href={IOS_URL_NATIVE}
            className="flex items-center gap-3 px-4 py-3.5 bg-suply-white hover:bg-suply-off-white transition-colors"
          >
            <img src="/Apple_logo_white.svg.png" alt="Apple" className="w-4 h-5 object-contain flex-shrink-0" style={{ filter: "brightness(0)" }} />
            <div className="flex-1 min-w-0">
              <p className="font-sans font-medium text-[13px] text-suply-black">App Store</p>
              <p className="font-sans text-[11px] text-suply-black/40">{t.appStoreRow}</p>
            </div>
            <span className="font-sans text-[12px] text-suply-black/35 flex-shrink-0">→</span>
          </a>
          {/* Google Play */}
          <a
            href={PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3.5 bg-suply-white hover:bg-suply-off-white transition-colors"
          >
            <img src="/Google_Play_2022_icon.svg.png" alt="Google Play" className="w-4 h-4 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-sans font-medium text-[13px] text-suply-black">Google Play</p>
              <p className="font-sans text-[11px] text-suply-black/40">{t.playRow}</p>
            </div>
            <span className="font-sans text-[12px] text-suply-black/35 flex-shrink-0">→</span>
          </a>
          {/* Direct APK */}
          <a
            href={INSTALL_PAGE}
            className="flex items-center gap-3 px-4 py-3.5 bg-suply-white hover:bg-suply-off-white transition-colors"
          >
            <img src="/apk.png" alt="APK" className="w-4 h-4 object-contain flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-sans font-medium text-[13px] text-suply-black">Android APK</p>
              <p className="font-sans text-[11px] text-suply-black/40">
                {isChina ? t.apkRowChina : t.apkRowDefault}
              </p>
            </div>
            <span className="font-sans text-[12px] text-suply-black/35 flex-shrink-0">→</span>
          </a>
        </div>
      )}
    </div>
  );
}

// ─── Language switcher ───────────────────────────────────────────────────────

function LangSwitcher({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <div className="flex items-center gap-1">
      {LANGS.map(({ code, label }) => (
        <button
          key={code}
          onClick={() => onChange(code)}
          className={`font-sans text-[12px] px-2 py-1 rounded-md transition-colors ${
            lang === code
              ? "text-suply-black font-semibold bg-suply-black/8"
              : "text-suply-black/35 hover:text-suply-black/60"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ScanPage() {
  const [platform, setPlatform] = useState<Platform>("detecting");
  const [lang, setLang] = useState<Lang>("en");
  const [langDetected, setLangDetected] = useState(false);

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

  return (
    <div className="min-h-screen bg-suply-off-white flex flex-col">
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
      <nav className="px-6 pt-6 pb-2 flex items-center justify-between flex-shrink-0">
        <a href="/" className="flex items-center">
          <img
            src="/logo_white (1).png"
            alt="Suply"
            className="h-[22px] w-auto"
            style={{ filter: "invert(1)" }}
          />
        </a>
        <LangSwitcher lang={lang} onChange={setLang} />
      </nav>

      <div className="flex-1 flex flex-col justify-between px-6 pt-8 pb-10 max-w-[420px] mx-auto w-full">
        {/* Identity */}
        <div className="flex flex-col items-center text-center">
          <img
            src="/android-chrome-192x192.png"
            alt="Echo by Suply"
            className="w-24 h-24 rounded-[26px] mb-7 shadow-md"
          />
          <h1 className="font-display text-[72px] uppercase text-suply-black leading-[0.9] mb-3">ECHO</h1>
          <p className="font-sans text-[16px] text-suply-black/50 leading-[1.6]">{t.tagline}</p>
        </div>

        {/* CTA */}
        <div className="flex flex-col items-center gap-3 mt-12">

          {/* Detecting */}
          {platform === "detecting" && (
            <div className="w-5 h-5 border-2 border-suply-black/15 border-t-suply-black/50 rounded-full animate-spin" />
          )}

          {/* Android → Google Play */}
          {platform === "android" && (
            <>
              <PrimaryBtn
                href={PLAY_URL}
                icon={<img src="/Google_Play_2022_icon.svg.png" alt="" className="w-5 h-5" />}
                top={t.getOnPlay}
                label={t.googlePlay}
              />
              <p className="font-sans text-[12px] text-suply-black/30">{t.free}</p>
              <DownloadOptions isChina={false} t={t} />
            </>
          )}

          {/* iOS → App Store */}
          {platform === "ios" && (
            <>
              {IOS_URL ? (
                <PrimaryBtn
                  href={IOS_URL_NATIVE}
                  icon={<img src="/Apple_logo_white.svg.png" alt="" className="w-4 h-5 object-contain" />}
                  top={t.downloadOn}
                  label={t.appStore}
                />
              ) : (
                <>
                  <PrimaryBtn
                    disabled
                    icon={<img src="/Apple_logo_white.svg.png" alt="" className="w-4 h-5 object-contain" style={{ filter: "brightness(0) opacity(0.3)" }} />}
                    top={t.comingTo}
                    label={t.appStore}
                  />
                  <a
                    href={`mailto:hello@suply.ai?subject=Echo%20iOS%20early%20access`}
                    className="font-sans text-[14px] text-suply-black/50 hover:text-suply-black transition-colors border-b border-suply-black/20 leading-tight"
                  >
                    {t.notifyMe}
                  </a>
                </>
              )}
              <DownloadOptions isChina={false} t={t} />
            </>
          )}

          {/* China + Android → install page */}
          {platform === "china-android" && (
            <>
              <a
                href={INSTALL_PAGE}
                className="w-full flex items-center gap-3 bg-suply-black hover:bg-suply-black/85 rounded-[16px] px-5 py-4 transition-colors active:scale-[0.98]"
              >
                <img src="/apk.png" alt="" className="w-5 h-5 object-contain flex-shrink-0 brightness-0 invert" />
                <span className="flex flex-col items-start">
                  <span className="font-sans text-[10px] text-suply-white/55 leading-none mb-0.5">{t.downloadLabel}</span>
                  <span className="font-sans font-semibold text-[17px] text-suply-white leading-none">{t.echoForAndroid}</span>
                </span>
              </a>
              <p className="font-sans text-[12px] text-suply-black/30">{t.apkMeta}</p>
              <DownloadOptions isChina={true} t={t} />
            </>
          )}

          {/* China + iOS → App Store (international) */}
          {platform === "china-ios" && (
            <>
              <PrimaryBtn
                href={IOS_URL_NATIVE}
                icon={<img src="/Apple_logo_white.svg.png" alt="" className="w-4 h-5 object-contain" />}
                top={t.downloadOn}
                label={t.appStore}
              />
              <DownloadOptions isChina={true} t={t} />
            </>
          )}

          {/* Desktop */}
          {platform === "desktop" && (
            <>
              <p className="font-sans text-[14px] text-suply-black/45 text-center max-w-[260px] leading-[1.6]">
                {t.desktopPrompt}
              </p>
              <div className="flex gap-3 w-full">
                <a
                  href={PLAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-suply-black text-suply-white font-sans font-medium text-[14px] rounded-[12px] px-4 py-3.5 hover:bg-suply-black/85 transition-colors"
                >
                  <img src="/Google_Play_2022_icon.svg.png" alt="" className="w-4 h-4" />
                  Google Play
                </a>
                <a
                  href={IOS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-suply-black text-suply-white font-sans font-medium text-[14px] rounded-[12px] px-4 py-3.5 hover:bg-suply-black/85 transition-colors"
                >
                  <img src="/Apple_logo_white.svg.png" alt="" className="w-4 h-4 object-contain" />
                  App Store
                </a>
              </div>
              <a
                href={INSTALL_PAGE}
                className="font-sans text-[13px] text-suply-black/40 hover:text-suply-black/65 transition-colors underline underline-offset-2"
              >
                {t.cantAccessPlay}
              </a>
            </>
          )}

        </div>
      </div>

      <div className="px-6 pb-6 flex items-center justify-center gap-5 flex-shrink-0">
        <a href="/privacy" className="font-sans text-[11px] text-suply-black/25 hover:text-suply-black/50 transition-colors">{t.privacy}</a>
        <span className="text-suply-black/15 text-[11px]">·</span>
        <a href="/trust" className="font-sans text-[11px] text-suply-black/25 hover:text-suply-black/50 transition-colors">{t.trust}</a>
        <span className="text-suply-black/15 text-[11px]">·</span>
        <a href="/echo-support" className="font-sans text-[11px] text-suply-black/25 hover:text-suply-black/50 transition-colors">Support</a>
      </div>
    </div>
  );
}
