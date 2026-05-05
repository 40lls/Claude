import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.clientName || !body.clientEmail) {
    return Response.json({ error: "Name and email are required" }, { status: 400 });
  }

  const project = await db.project.create({
    data: {
      clientName: body.clientName,
      clientEmail: body.clientEmail,
      clientPhone: body.clientPhone ?? null,
      address: body.address ?? null,
      notes: body.notes ?? null,
      appointmentAt: body.appointmentAt ? new Date(body.appointmentAt) : null,
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  return Response.json({
    token: project.token,
    portalUrl: `${baseUrl}/project/${project.token}`,
  }, { status: 201 });
}
