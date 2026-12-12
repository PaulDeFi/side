import { NextResponse, type NextRequest } from "next/server";
import { shouldHideNonCoupleFlow, shouldRedirectRecipient } from "@/lib/flags";

const HIDDEN_LANDINGS = new Set(["/offrir-a-enfants", "/offrir-a-maman", "/offrir-a-grands-parents"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (HIDDEN_LANDINGS.has(pathname) && shouldHideNonCoupleFlow()) {
    return NextResponse.redirect(new URL("/offrir-a-couple", request.url), 308);
  }
  if (pathname === "/creer" || pathname.startsWith("/questions/")) {
    const dest = request.nextUrl.searchParams.get("destinataire");
    if (shouldRedirectRecipient(dest)) {
      return NextResponse.redirect(new URL("/offrir-a-couple", request.url), 308);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/creer", "/questions/:path*", "/offrir-a-enfants", "/offrir-a-maman", "/offrir-a-grands-parents"],
};
