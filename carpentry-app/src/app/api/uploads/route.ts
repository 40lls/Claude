import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { writeFile } from "fs/promises";
import { NextRequest } from "next/server";
import path from "path";

export async function POST(req: NextRequest) {
  // Both admin and clients can upload; client requests include token param
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const projectId = url.searchParams.get("projectId");

  let project = null;

  if (token) {
    project = await db.project.findUnique({ where: { token } });
    if (!project) return Response.json({ error: "Invalid token" }, { status: 403 });
  } else {
    if (!(await isAdminAuthenticated())) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!projectId) return Response.json({ error: "Missing projectId" }, { status: 400 });
    project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return Response.json({ error: "Not found" }, { status: 404 });
  }

  const formData = await req.formData();
  const files = formData.getAll("files") as File[];

  if (!files.length) return Response.json({ error: "No files" }, { status: 400 });

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  const urls: string[] = [];

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = file.name.split(".").pop() ?? "jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    await writeFile(path.join(uploadDir, filename), buffer);
    urls.push(`/uploads/${filename}`);
  }

  const existing: string[] = JSON.parse(project.photos);
  const updated = [...existing, ...urls];
  await db.project.update({
    where: { id: project.id },
    data: { photos: JSON.stringify(updated) },
  });

  return Response.json({ urls });
}
