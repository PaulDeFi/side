import { HomePage } from "@/components/home-page";
import { BRAND } from "@/lib/brand";
import { loadSocialProof } from "@/lib/load-social-proof";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: `${BRAND.name} — ${BRAND.tagline}`,
  path: "/",
});

export default async function Page() {
  const proof = await loadSocialProof();
  return <HomePage proof={proof} />;
}
