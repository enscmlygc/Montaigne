// GET /api/aps/login — Autodesk 3-legged OAuth akışını başlatır.
import { randomBytes } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { buildAuthorizeUrl, isApsConfigured, resolveCallbackUrl } from "@/lib/aps";
import { setState } from "@/lib/apsSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  if (!isApsConfigured) {
    const url = new URL("/forma", req.url);
    url.searchParams.set(
      "aps_error",
      "APS yapılandırılmamış: APS_CLIENT_ID ve APS_CLIENT_SECRET tanımlayın.",
    );
    return NextResponse.redirect(url);
  }

  const origin = new URL(req.url).origin;
  const redirectUri = resolveCallbackUrl(origin);
  const state = randomBytes(16).toString("hex");

  const res = NextResponse.redirect(buildAuthorizeUrl(redirectUri, state));
  setState(res, state);
  return res;
}
