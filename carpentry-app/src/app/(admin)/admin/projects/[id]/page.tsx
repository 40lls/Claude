import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import ProjectDetail from "./ProjectDetail";

export default async function AdminProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await db.project.findUnique({
    where: { id },
    include: {
      estimateOptions: { orderBy: { sortOrder: "asc" } },
      quote: true,
    },
  });
  if (!project) notFound();
  return <ProjectDetail project={JSON.parse(JSON.stringify(project))} />;
}
