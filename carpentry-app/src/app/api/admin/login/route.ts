import { adminLogin } from "@/lib/auth";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { password } = await req.json();
  const ok = await adminLogin(password);
  if (!ok) return Response.json({ error: "Invalid password" }, { status: 401 });
  return Response.json({ ok: true });
}
