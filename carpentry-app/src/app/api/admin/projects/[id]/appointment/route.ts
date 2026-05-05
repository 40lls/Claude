import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const { appointmentAt } = await req.json();
  const project = await db.project.update({
    where: { id },
    data: { appointmentAt: appointmentAt ? new Date(appointmentAt) : null },
  });
  return Response.json(project);
}
