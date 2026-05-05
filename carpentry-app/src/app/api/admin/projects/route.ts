import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const projects = await db.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { quote: true },
  });
  return Response.json(projects);
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const project = await db.project.create({
    data: {
      clientName: body.clientName,
      clientEmail: body.clientEmail,
      clientPhone: body.clientPhone ?? null,
      address: body.address ?? null,
      notes: body.notes ?? null,
    },
  });
  return Response.json(project, { status: 201 });
}
