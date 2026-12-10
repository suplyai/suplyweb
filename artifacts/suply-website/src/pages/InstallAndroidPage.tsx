import React, { useState } from "react";
import { Helmet } from "react-helmet-async";

const APK_URL = "/echo-android-latest.apk";

const steps = {
  en: [
    {
      n: "1",
      title: "Tap the download button below",
      body: 'Your browser will warn "This type of file can harm your device." This is Android\'s standard warning for any file downloaded outside the Play Store — it shows for all legitimate apps too. Tap "Download anyway."',
    },
    {
      n: "2",
      title: "Open the downloaded file",
      body: 'Find the file in your browser\'s download tray or in your Files app under Downloads. Tap "suply-echo-latest.apk" to begin installation.',
    },
    {
      n: "3",
      title: "Allow installation from this source",
      body: 'Android will ask to allow your browser to install apps. Tap "Settings," then enable "Allow from this source," then go back and tap "Install." You only need to do this once.',
    },
    {
      n: "4",
      title: "Install and open",
      body: "Tap Install. Once complete, open Suply Echo. You're running the official Suply app — signed by Suply Ltd and identical to the Play Store build.",
    },
  ],
  zh: [
    {
      n: "1",
      title: "点击下方下载按钮",
      body: '您的浏览器会提示"此类型的文件可能会损害您的设备"。这是Android对所有非应用商店下载的标准提示——正规应用也会显示此提示。点击"仍然下载"。',
    },
    {
      n: "2",
      title: "打开已下载的文件",
      body: '在浏览器下载栏或文件管理器的"下载"目录中找到该文件，点击"suply-echo-latest.apk"开始安装。',
    },
    {
      n: "3",
      title: "允许安装来自此来源的应用",
      body: 'Android会询问是否允许您的浏览器安装应用。点击"设置"，启用"允许来自此来源"，然后返回并点击"安装"。此操作只需进行一次。',
    },
    {
      n: "4",
      title: "安装并打开",
      body: "点击安装。完成后打开Suply Echo。您正在运行官方Suply应用——由Suply Ltd签名，与Play Store版本完全相同。",
    },
  ],
};

export default function InstallAndroidPage() {
  const [lang, setLang] = useState<"en" | "zh">("en");
  const s = steps[lang];

  return (
    <div className="min-h-screen bg-suply-off-white flex flex-col">
      <Helmet>
        <title>Install Suply Echo on Android — Direct APK Download</title>
        <meta name="description" content="Step-by-step guide to installing the Suply Echo Android app via direct APK download. Official app signed by Suply Ltd." />
        <link rel="canonical" href="https://suply.co/install/android" />
        <meta property="og:title" content="Install Suply Echo on Android" />
        <meta property="og:description" content="Download and install the official Suply Echo APK. Step-by-step instructions for Android devices." />
        <meta property="og:url" content="https://suply.co/install/android" />
        <meta name="twitter:title" content="Install Suply Echo on Android" />
        <meta name="twitter:description" content="Download and install the official Suply Echo APK for Android." />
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
        <div className="flex gap-1 bg-suply-black/6 rounded-[8px] p-0.5">
          {(["en", "zh"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`px-3 py-1 rounded-[6px] font-sans text-[12px] font-medium transition-colors ${
                lang === l
                  ? "bg-suply-white text-suply-black shadow-sm"
                  : "text-suply-black/45 hover:text-suply-black/70"
              }`}
            >
              {l === "en" ? "EN" : "中文"}
            </button>
          ))}
        </div>
      </nav>

      <div className="flex-1 px-6 pt-8 pb-12 max-w-[480px] mx-auto w-full">
        <div className="flex flex-col items-center text-center mb-10">
          <img
            src="/android-chrome-192x192.png"
            alt="Echo by Suply"
            className="w-16 h-16 rounded-[18px] mb-5 shadow-md"
          />
          <h1 className="font-display text-[28px] uppercase text-suply-black leading-tight mb-2">
            {lang === "en" ? "Installing Suply Echo" : "安装 Suply Echo"}
          </h1>
          <p className="font-sans text-[14px] text-suply-black/50 leading-[1.6] max-w-[320px]">
            {lang === "en"
              ? "This is the official Suply app. Direct installation takes under a minute."
              : "这是官方Suply应用。直接安装不到一分钟即可完成。"}
          </p>
        </div>

        {/* Download CTA */}
        <a
          href={APK_URL}
          className="w-full flex items-center justify-center gap-3 bg-suply-black text-suply-white font-sans font-semibold text-[17px] rounded-[16px] px-6 py-4 hover:bg-suply-black/85 transition-colors active:scale-[0.98] mb-3"
        >
          <img src="/apk.png" alt="" className="w-5 h-5 flex-shrink-0 object-contain brightness-0 invert" />
          {lang === "en" ? "Download Suply Echo APK" : "下载 Suply Echo APK"}
        </a>
        <p className="text-center font-sans text-[12px] text-suply-black/35 mb-10">
          {lang === "en" ? "v1.7.0 · ~16 MB · Android 9+" : "v1.7.0 · 约16MB · Android 9+"}
        </p>

        {/* Trust badge */}
        <div className="bg-suply-mint/30 border border-suply-mint rounded-[12px] px-4 py-3 mb-8 flex items-start gap-3">
          <span className="text-[18px] mt-0.5 flex-shrink-0">🔒</span>
          <p className="font-sans text-[13px] text-suply-black/70 leading-[1.55]">
            {lang === "en"
              ? "This APK is signed by Suply Ltd and is identical to the Play Store build. Android's warning is shown for all direct installs — it is not a sign of a problem with this file."
              : "此APK由Suply Ltd签名，与Play Store版本完全相同。Android对所有直接安装均会显示此警告——这并不表示该文件存在问题。"}
          </p>
        </div>

        {/* Steps */}
        <h2 className="font-display text-[13px] uppercase tracking-[0.12em] text-suply-black/40 mb-4">
          {lang === "en" ? "STEP BY STEP" : "安装步骤"}
        </h2>
        <div className="flex flex-col gap-5">
          {s.map((step) => (
            <div key={step.n} className="flex gap-4">
              <div className="w-7 h-7 rounded-full bg-suply-black flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="font-display text-[12px] text-suply-white">{step.n}</span>
              </div>
              <div>
                <p className="font-sans font-semibold text-[14px] text-suply-black mb-1">{step.title}</p>
                <p className="font-sans text-[13px] text-suply-black/55 leading-[1.6]">{step.body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Help */}
        <div className="mt-10 pt-8 border-t border-suply-black/[0.07]">
          <p className="font-sans text-[13px] text-suply-black/40 text-center leading-[1.6]">
            {lang === "en" ? (
              <>Problems? Visit our{" "}
                <a href="/echo-support" className="underline underline-offset-2 hover:text-suply-black/70">
                  support page
                </a>
                {" "}or email{" "}
                <a href="mailto:hello@suply.ai" className="underline underline-offset-2 hover:text-suply-black/70">
                  hello@suply.ai
                </a>
              </>
            ) : (
              <>遇到问题？访问我们的{" "}
                <a href="/echo-support" className="underline underline-offset-2 hover:text-suply-black/70">
                  支持页面
                </a>
                {" "}或发送邮件至{" "}
                <a href="mailto:hello@suply.ai" className="underline underline-offset-2 hover:text-suply-black/70">
                  hello@suply.ai
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
