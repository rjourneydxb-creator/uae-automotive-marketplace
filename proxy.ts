import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { isLocalizable } from "@/lib/i18n/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /en/... is never a public URL: send it to the unprefixed English address.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const isArabic = pathname === "/ar" || pathname.startsWith("/ar/");
  // English public pages are served from the [locale] segment without showing it in the URL.
  const rewriteTo = !isArabic && isLocalizable(pathname) ? `/en${pathname === "/" ? "/" : pathname}` : undefined;

  const response = await updateSession(request, rewriteTo);
  // Arabic pages stay out of search results until the translation has been reviewed.
  if (isArabic && process.env.NEXT_PUBLIC_INDEX_ARABIC !== "true") response.headers.set("X-Robots-Tag", "noindex, follow");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|xml|txt)$).*)"],
};
