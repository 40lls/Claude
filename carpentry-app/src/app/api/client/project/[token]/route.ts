import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const project = await db.project.findUnique({
    where: { token },
    include: { estimateOptions: { orderBy: { sortOrder: "asc" } }, quote: true },
  });
  if (!project) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(project);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const project = await db.project.findUnique({ where: { token } });
  if (!project) return Response.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const allowed = ["clientName", "clientEmail", "clientPhone", "address", "notes", "appointmentAt"];
  const data: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) data[key] = body[key];
  }

  const updated = await db.project.update({ where: { token }, data });
  return Response.json(updated);
}
