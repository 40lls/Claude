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
  const body = await req.json();
  const option = await db.estimateOption.create({
    data: {
      projectId: id,
      label: body.label,
      description: body.description ?? null,
      category: body.category ?? "general",
      minCents: body.minCents ?? 0,
      maxCents: body.maxCents ?? 0,
      defaultOn: body.defaultOn ?? false,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return Response.json(option, { status: 201 });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const { optionId, ...data } = await req.json();
  const option = await db.estimateOption.update({
    where: { id: optionId, projectId: id },
    data,
  });
  return Response.json(option);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const { optionId } = await req.json();
  await db.estimateOption.delete({ where: { id: optionId, projectId: id } });
  return Response.json({ ok: true });
}
