import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, gateToken, safeEqual } from "@/lib/passcode";

// Temporary passcode gate for M1–M3. Replaced by Supabase auth in M4.
export async function proxy(request: NextRequest) {
  const passcode = process.env.APP_PASSCODE;
  const isApi = request.nextUrl.pathname.startsWith("/api/");

  if (!passcode) {
    // Fail closed: no passcode configured means nobody gets in.
    return isApi
      ? NextResponse.json({ error: "gate_not_configured" }, { status: 503 })
      : new NextResponse("APP_PASSCODE manquant.", { status: 503 });
  }

  const cookie = request.cookies.get(GATE_COOKIE)?.value ?? "";
  if (cookie && safeEqual(cookie, await gateToken(passcode))) return NextResponse.next();

  if (isApi) return NextResponse.json({ error: "locked" }, { status: 401 });
  const url = request.nextUrl.clone();
  url.pathname = "/unlock";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    // Everything except the unlock flow, the privacy page and static assets.
    "/((?!unlock|api/unlock|confidentialite|_next/static|_next/image|favicon.ico|icons/|manifest.webmanifest).*)",
  ],
};
