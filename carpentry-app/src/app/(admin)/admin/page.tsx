import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { STAGE_LABELS } from "@/lib/utils";
import Link from "next/link";
import AdminHeader from "./AdminHeader";

function stageBadgeVariant(stage: string): "default" | "success" | "warning" | "info" | "muted" {
  const map: Record<string, "default" | "success" | "warning" | "info" | "muted"> = {
    LEAD: "info",
    ESTIMATE: "warning",
    QUOTED: "warning",
    CONTRACTED: "success",
    IN_PROGRESS: "success",
    COMPLETE: "muted",
  };
  return map[stage] ?? "default";
}

export default async function AdminDashboard() {
  const projects = await db.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { quote: true },
  });

  const counts = {
    LEAD: projects.filter((p) => p.stage === "LEAD").length,
    ESTIMATE: projects.filter((p) => p.stage === "ESTIMATE").length,
    QUOTED: projects.filter((p) => p.stage === "QUOTED").length,
    CONTRACTED: projects.filter((p) => p.stage === "CONTRACTED").length,
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <AdminHeader />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">Projects</h1>
            <p className="text-stone-500">{projects.length} total</p>
          </div>
          <Link
            href="/admin/projects/new"
            className="inline-flex h-10 items-center justify-center rounded-md bg-amber-700 px-4 text-sm font-medium text-white hover:bg-amber-800"
          >
            + New Project
          </Link>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Object.entries(counts).map(([stage, count]) => (
            <div key={stage} className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
              <p className="text-2xl font-bold text-stone-900">{count}</p>
              <p className="text-sm text-stone-500">{STAGE_LABELS[stage]}</p>
            </div>
          ))}
        </div>

        {/* Project list */}
        <div className="rounded-lg border border-stone-200 bg-white shadow-sm overflow-hidden">
          {projects.length === 0 ? (
            <div className="px-6 py-12 text-center text-stone-400">
              No projects yet. Create your first one.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-stone-100 bg-stone-50 text-xs uppercase tracking-wider text-stone-400">
                <tr>
                  <th className="px-4 py-3 text-left">Client</th>
                  <th className="px-4 py-3 text-left">Address</th>
                  <th className="px-4 py-3 text-left">Stage</th>
                  <th className="px-4 py-3 text-left">Quote</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/projects/${project.id}`} className="font-medium text-stone-900 hover:text-amber-700">
                        {project.clientName}
                      </Link>
                      <p className="text-xs text-stone-400">{project.clientEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{project.address ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={stageBadgeVariant(project.stage)}>
                        {STAGE_LABELS[project.stage]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {project.quote ? `$${(project.quote.totalCents / 100).toLocaleString()}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-stone-400">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
