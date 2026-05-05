import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { NextRequest } from "next/server";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const project = await db.project.findUnique({
    where: { token },
    include: { quote: true },
  });

  if (!project) return Response.json({ error: "Not found" }, { status: 404 });
  if (!project.quote) return Response.json({ error: "No quote" }, { status: 400 });
  if (project.stage !== "QUOTED") {
    return Response.json({ error: "Not in quoted stage" }, { status: 400 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

  await db.quote.update({
    where: { projectId: project.id },
    data: { acceptedAt: new Date(), acceptedBy: project.clientName },
  });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "aud",
          unit_amount: project.quote.depositCents,
          product_data: {
            name: "Project Deposit (50%)",
            description: `Carpentry project deposit for ${project.clientName}`,
          },
        },
        quantity: 1,
      },
    ],
    customer_email: project.clientEmail,
    success_url: `${baseUrl}/project/${token}?payment=success`,
    cancel_url: `${baseUrl}/project/${token}?payment=cancelled`,
    metadata: { projectId: project.id, token },
  });

  await db.project.update({
    where: { id: project.id },
    data: { stage: "CONTRACTED", stripeSessionId: session.id },
  });

  return Response.json({ url: session.url });
}
