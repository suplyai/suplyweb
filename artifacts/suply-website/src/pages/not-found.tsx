import { Layout, PageHero } from "@/components/site/Layout";
import { ButtonLink } from "@/components/site/primitives";

export default function NotFound() {
  return (
    <Layout lang="en">
      <title>Page Not Found — Suply</title>
      <meta name="robots" content="noindex" />
      <PageHero
        eyebrow="404"
        title="This shipment went off route."
        intro="The page you were looking for doesn’t exist or has moved."
        className="min-h-[60vh] pb-32 md:pb-40"
      >
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/faq" variant="outline-lg" arrow={false}>
          Read the FAQ
        </ButtonLink>
      </PageHero>
    </Layout>
  );
}
