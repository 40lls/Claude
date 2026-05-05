"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName: form.get("clientName"),
        clientEmail: form.get("clientEmail"),
        clientPhone: form.get("clientPhone"),
        address: form.get("address"),
        notes: form.get("notes"),
      }),
    });
    if (res.ok) {
      const project = await res.json();
      router.push(`/admin/projects/${project.id}`);
    } else {
      const json = await res.json();
      setError(json.error ?? "Failed to create project");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-8">
      <div className="mx-auto max-w-xl">
        <Link href="/admin" className="mb-6 inline-flex items-center text-sm text-stone-500 hover:text-stone-700">
          ← Dashboard
        </Link>
        <h1 className="mb-6 text-2xl font-bold text-stone-900">New Project</h1>
        <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="clientName">Client Name *</Label>
              <Input id="clientName" name="clientName" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clientEmail">Email *</Label>
              <Input id="clientEmail" name="clientEmail" type="email" required />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="clientPhone">Phone</Label>
              <Input id="clientPhone" name="clientPhone" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={loading}>
            {loading ? "Creating…" : "Create Project"}
          </Button>
        </form>
      </div>
    </div>
  );
}
