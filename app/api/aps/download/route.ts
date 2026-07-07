// GET /api/aps/download?project=<id>&item=<itemUrn>
// Öğenin en güncel sürümü için imzalı (geçici) indirme bağlantısı döndürür.
import { NextResponse, type NextRequest } from "next/server";
import { getItemDownloadUrl, toApiId } from "@/lib/aps";
import { apsError, apsJson, requireAps } from "@/lib/apsRoute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAps(req);
  if (auth instanceof Response) return auth;

  const params = new URL(req.url).searchParams;
  const project = params.get("project");
  const item = params.get("item");

  if (!project || !item) {
    return NextResponse.json(
      { error: "project ve item parametreleri gerekli." },
      { status: 400 },
    );
  }

  try {
    const result = await getItemDownloadUrl(auth.accessToken, toApiId(project), item);
    return apsJson(result, auth);
  } catch (e) {
    return apsError(e);
  }
}
