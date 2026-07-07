// GET /api/aps/projects?hub=<hubId> — bir hub'daki projeler.
import { NextResponse, type NextRequest } from "next/server";
import { listProjects } from "@/lib/aps";
import { apsError, apsJson, requireAps } from "@/lib/apsRoute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAps(req);
  if (auth instanceof Response) return auth;

  const hub = new URL(req.url).searchParams.get("hub");
  if (!hub) {
    return NextResponse.json({ error: "hub parametresi gerekli." }, { status: 400 });
  }

  try {
    const projects = await listProjects(auth.accessToken, hub);
    return apsJson({ projects }, auth);
  } catch (e) {
    return apsError(e);
  }
}
