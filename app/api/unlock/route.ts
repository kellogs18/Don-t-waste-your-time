import { NextResponse } from "next/server";
import { GATE_COOKIE, GATE_MAX_AGE_S, gateToken, safeEqual } from "@/lib/passcode";

export async function POST(request: Request) {
  const passcode = process.env.APP_PASSCODE;
  if (!passcode) return NextResponse.json({ error: "gate_not_configured" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  const code = typeof body?.code === "string" ? body.code : "";
  const expected = await gateToken(passcode);
  if (!safeEqual(await gateToken(code), expected)) {
    return NextResponse.json({ error: "bad_code" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(GATE_COOKIE, expected, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: GATE_MAX_AGE_S,
  });
  return res;
}
