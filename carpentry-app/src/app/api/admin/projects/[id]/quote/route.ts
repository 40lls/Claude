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

  const totalCents = body.totalCents as number;
  const depositCents = Math.round(totalCents * 0.5);

  const quote = await db.quote.upsert({
    where: { projectId: id },
    update: {
      lineItems: JSON.stringify(body.lineItems ?? []),
      totalCents,
      depositCents,
      scope: body.scope ?? null,
      materials: body.materials ?? null,
      timeline: body.timeline ?? null,
      terms: body.terms ?? null,
    },
    create: {
      projectId: id,
      lineItems: JSON.stringify(body.lineItems ?? []),
      totalCents,
      depositCents,
      scope: body.scope ?? null,
      materials: body.materials ?? null,
      timeline: body.timeline ?? null,
      terms: body.terms ?? null,
    },
  });

  await db.project.update({ where: { id }, data: { stage: "QUOTED" } });

  return Response.json(quote);
}
