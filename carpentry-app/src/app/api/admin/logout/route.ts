import { adminLogout } from "@/lib/auth";

export async function POST() {
  await adminLogout();
  return Response.json({ ok: true });
}
