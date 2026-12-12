import { HomePage } from "@/components/home-page";
import { loadSocialProof } from "@/lib/load-social-proof";

export const dynamic = "force-dynamic";

export default async function Page() {
  const proof = await loadSocialProof();
  return <HomePage proof={proof} />;
}
