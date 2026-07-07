// GET /api/aps/hubs — kullanıcının erişebildiği hub'lar (ACC hesapları).
import { type NextRequest } from "next/server";
import { listHubs } from "@/lib/aps";
import { apsError, apsJson, requireAps } from "@/lib/apsRoute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAps(req);
  if (auth instanceof Response) return auth;
  try {
    const hubs = await listHubs(auth.accessToken);
    return apsJson({ hubs }, auth);
  } catch (e) {
    return apsError(e);
  }
}
