import { useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/site/Layout";
import { Arrow, ButtonLink, SmartLink } from "@/components/site/primitives";
import { SplitReveal } from "@/components/site/motion";
import { useActiveSection } from "@/components/site/useActiveSection";
import { ArticleBody, Inlines } from "@/components/field-guide/ArticleBody";
import { ContentsRail } from "@/components/field-guide/ContentsRail";
import { articleContent } from "@/content/field-guide/articles";
import { FIELD_GUIDE_INTRO, FIELD_GUIDE_PATH } from "@/content/field-guide/catalog";
import { linksIn, wordCount } from "@/lib/markdown";
import { routeMeta } from "@/routeMeta";
import { ORG_ID, pageUrl, TAGLINE } from "@/seo/site";
import NotFound from "@/pages/not-found";
import { ArticleRow } from "./FieldGuidePage";

const CAL_URL = "https://cal.com/suply/30min";

/** One Field guide article, its text exactly as written, then the rest of its topic. */
export default function FieldGuideArticlePage({ slug }: { slug: string }) {
  const article = useMemo(() => articleContent(slug), [slug]);
  const sections = useMemo(
    () => (article?.blocks ?? []).flatMap((b) => (b.t === "h" && b.level === 2 ? [{ id: b.id, c: b.c }] : [])),
    [article],
  );
  const ids = useMemo(() => sections.map((s) => s.id), [sections]);
  const active = useActiveSection(ids);

  if (!article) return <NotFound />;
  const meta = routeMeta[article.path];
  const { topic } = article;
  const others = topic.articles.filter((a) => a.slug !== slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": pageUrl(article.path),
    headline: article.title,
    description: article.description,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
    articleSection: topic.title,
    isPartOf: { "@id": `${pageUrl(FIELD_GUIDE_PATH)}#webpage` },
    mainEntityOfPage: { "@id": `${pageUrl(article.path)}#webpage` },
    image: meta?.ogImage,
    wordCount: wordCount(article.text),
    citation: linksIn(article.blocks).filter((href) => !/^https?:\/\/(www\.)?suply\.ai/i.test(href)),
    url: pageUrl(article.path),
  };

  const back = (
    <SmartLink href={`${FIELD_GUIDE_PATH}#${topic.id}`} className="group mb-8 flex items-start gap-3 text-[0.9375rem] leading-snug">
      <Arrow className="mt-[0.2em] h-3.5 w-3.5 shrink-0 rotate-180 text-gray-50 transition-transform duration-300 group-hover:-translate-x-[3px] group-hover:text-ink" />
      <span>
        <span className="block font-medium text-ink">Field guide</span>
        <span className="mt-0.5 block text-gray-50">{topic.title}</span>
      </span>
    </SmartLink>
  );

  return (
    <Layout lang="en">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <article>
        <header className="pb-10 pt-14 md:pb-14 md:pt-24">
          <div className="container-x">
            <SplitReveal as="h1" trigger="mount" text={article.title} className="type-h1 max-w-[60rem]" />
          </div>
        </header>

        <div className="pb-20 md:pb-28">
          <div className="container-x lg:grid lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-3">
              {sections.length ? (
                <ContentsRail
                  label="In this article"
                  items={sections.map((s) => ({ id: s.id, label: <Inlines c={s.c} /> }))}
                  active={active}
                  top={back}
                  desktopOnly
                />
              ) : (
                <div className="hidden lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:block">{back}</div>
              )}
            </div>

            <div className="min-w-0 max-w-[44rem] lg:col-span-7 lg:col-start-5">
              <ArticleBody blocks={article.blocks} />

              <p className="mt-12 border-t border-gray-20 pt-6 text-[0.875rem] leading-[1.75] text-gray-50">{FIELD_GUIDE_INTRO.note}</p>

              <div className="mt-12 rounded-[1.75rem] bg-sage-10 p-6 sm:p-8 md:p-10">
                <p className="type-h3 max-w-[26rem] text-ink">{TAGLINE.en}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href="/assessment" className="max-w-full whitespace-normal text-center">
                    Take the free cold chain assessment
                  </ButtonLink>
                  <ButtonLink href={CAL_URL} target="_blank" rel="noopener noreferrer" variant="outline-lg" className="max-w-full whitespace-normal text-center">
                    Talk to us
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section aria-labelledby="more-in-topic" className="border-t border-gray-20 pb-20 pt-14 md:pb-28 md:pt-20">
          <div className="container-x lg:grid lg:grid-cols-12 lg:gap-12">
            <div className="mb-6 lg:col-span-3 lg:mb-0">
              <h2 id="more-in-topic" className="type-h4">
                {topic.title}
              </h2>
              <SmartLink
                href={FIELD_GUIDE_PATH}
                className="group mt-4 inline-flex items-center gap-2 text-[0.9375rem] font-medium text-ink underline decoration-gray-30 underline-offset-4 hover:decoration-ink"
              >
                Every article in the Field guide
                <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-[3px]" />
              </SmartLink>
            </div>
            <ul className="min-w-0 border-t border-gray-20 lg:col-span-8 lg:col-start-5">
              {others.map((a) => (
                <ArticleRow key={a.slug} article={a} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </Layout>
  );
}
