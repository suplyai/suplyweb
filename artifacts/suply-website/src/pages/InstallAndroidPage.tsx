import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { LifeBuoy, ShieldCheck } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { Reveal, SplitReveal, Stagger, StaggerItem } from "@/components/site/motion";
import { AppIcon, LangSegmented, StepCard, StoreButton } from "@/components/app-support/AppSupport";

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

const linkCls = "link-underline text-ink";

export default function InstallAndroidPage() {
  const [lang, setLang] = useState<"en" | "zh">("en");
  const s = steps[lang];
  const htmlLang = lang === "en" ? "en" : "zh";

  return (
    <Layout lang="en">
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

      {/* Hero and download */}
      <section className="pb-14 pt-8 md:pb-20 md:pt-14">
        <div className="container-x flex flex-col items-center text-center" lang={htmlLang}>
          <LangSegmented
            value={lang}
            onChange={(v: "en" | "zh") => setLang(v)}
            options={[
              { code: "en", label: "EN", htmlLang: "en" },
              { code: "zh", label: "中文", htmlLang: "zh" },
            ]}
          />

          <AppIcon size="md" className="mt-10 md:mt-12" />
          <SplitReveal
            key={lang}
            as="h1"
            trigger="mount"
            text={lang === "en" ? "Installing Suply Echo" : "安装 Suply Echo"}
            className="type-h1 mt-7 max-w-[40rem]"
          />
          <p className="text-xl-body mt-5 max-w-[34rem] text-gray-60">
            {lang === "en"
              ? "This is the official Suply app. Direct installation takes under a minute."
              : "这是官方Suply应用。直接安装不到一分钟即可完成。"}
          </p>

          {/* Download CTA */}
          <div className="mt-10 w-full max-w-[26rem]">
            <StoreButton
              href={APK_URL}
              icon={<img src="/apk.png" alt="" className="h-6 w-6 shrink-0 object-contain" />}
              label={lang === "en" ? "Download Suply Echo APK" : "下载 Suply Echo APK"}
            />
            <p className="tabular mt-3 text-[0.875rem] text-gray-50">
              {lang === "en" ? "v1.7.0 · ~16 MB · Android 9+" : "v1.7.0 · 约16MB · Android 9+"}
            </p>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="pb-20 md:pb-28" lang={htmlLang}>
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
              {/* Trust note */}
              <Reveal>
                <div className="flex items-start gap-4 rounded-[1.5rem] bg-sage-10 p-5 md:p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-signal">
                    <ShieldCheck className="h-5 w-5" strokeWidth={1.7} aria-hidden />
                  </span>
                  <p className="text-[0.9375rem] leading-relaxed text-sage-70">
                    {lang === "en"
                      ? "This APK is signed by Suply Ltd and is identical to the Play Store build. Android's warning is shown for all direct installs — it is not a sign of a problem with this file."
                      : "此APK由Suply Ltd签名，与Play Store版本完全相同。Android对所有直接安装均会显示此警告——这并不表示该文件存在问题。"}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          <Stagger as="ol" className="flex flex-col gap-3 lg:col-span-7" key={lang}>
            {s.map((step) => (
              <StaggerItem as="li" key={step.n}>
                <StepCard n={step.n} title={step.title} headingAs="h2">
                  <p>{step.body}</p>
                </StepCard>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Help */}
      <section className="pb-24 md:pb-32" lang={htmlLang}>
        <div className="container-x">
          <Reveal>
            <div className="card flex items-start gap-4 border border-gray-20 bg-white md:items-center md:gap-5 md:p-8">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-5 md:h-12 md:w-12">
                <LifeBuoy className="h-5 w-5" strokeWidth={1.6} aria-hidden />
              </span>
              <p className="text-l-body pt-1.5 text-gray-60 md:pt-0">
                {lang === "en" ? (
                  <>Problems? Visit our{" "}
                    <a href="/echo-support" className={linkCls}>
                      support page
                    </a>
                    {" "}or email{" "}
                    <a href="mailto:hello@suply.ai" className={linkCls}>
                      hello@suply.ai
                    </a>
                  </>
                ) : (
                  <>遇到问题？访问我们的{" "}
                    <a href="/echo-support" className={linkCls}>
                      支持页面
                    </a>
                    {" "}或发送邮件至{" "}
                    <a href="mailto:hello@suply.ai" className={linkCls}>
                      hello@suply.ai
                    </a>
                  </>
                )}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
