// Autodesk oturumunu kapatır (cookie'yi siler).
//   POST /api/aps/logout → JSON { ok: true }  (arayüzden fetch ile)
//   GET  /api/aps/logout → /forma sayfasına yönlendirir
import { NextResponse, type NextRequest } from "next/server";
import { clearSession } from "@/lib/apsSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST() {
  const res = NextResponse.json({ ok: true });
  clearSession(res);
  return res;
}

export function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/forma", req.url));
  clearSession(res);
  return res;
}
