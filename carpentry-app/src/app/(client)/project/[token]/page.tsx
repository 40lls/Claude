import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import ClientPortal from "./ClientPortal";

export default async function ProjectPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const project = await db.project.findUnique({
    where: { token },
    include: {
      estimateOptions: { orderBy: { sortOrder: "asc" } },
      quote: true,
    },
  });

  if (!project) notFound();

  return <ClientPortal project={JSON.parse(JSON.stringify(project))} />;
}
