// GET /api/aps/callback — Autodesk'ten dönen yetki kodunu token'a çevirir.
import { NextResponse, type NextRequest } from "next/server";
import { ApsError, exchangeCodeForTokens, resolveCallbackUrl } from "@/lib/aps";
import {
  applySession,
  clearState,
  readState,
  tokensFromResponse,
} from "@/lib/apsSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const forma = new URL("/forma", url.origin);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  if (oauthError) {
    forma.searchParams.set(
      "aps_error",
      url.searchParams.get("error_description") || oauthError,
    );
    const res = NextResponse.redirect(forma);
    clearState(res);
    return res;
  }

  const expected = readState(req);
  if (!code || !state || !expected || state !== expected) {
    forma.searchParams.set("aps_error", "Geçersiz OAuth oturumu (state uyuşmadı).");
    const res = NextResponse.redirect(forma);
    clearState(res);
    return res;
  }

  try {
    const redirectUri = resolveCallbackUrl(url.origin);
    const tokens = await exchangeCodeForTokens(code, redirectUri);
    const res = NextResponse.redirect(forma);
    applySession(res, tokensFromResponse(tokens));
    clearState(res);
    return res;
  } catch (e) {
    forma.searchParams.set(
      "aps_error",
      e instanceof ApsError ? e.message : "Token alınamadı.",
    );
    const res = NextResponse.redirect(forma);
    clearState(res);
    return res;
  }
}
