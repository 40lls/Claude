"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function IntakePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const data = {
      clientName: form.get("clientName"),
      clientEmail: form.get("clientEmail"),
      clientPhone: form.get("clientPhone"),
      address: form.get("address"),
      notes: form.get("notes"),
      appointmentAt: form.get("appointmentAt") || null,
    };

    const res = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Something went wrong");
      setLoading(false);
      return;
    }

    const { token } = await res.json();
    router.push(`/project/${token}?new=1`);
  }

  return (
    <div className="min-h-screen bg-stone-50 px-4 py-12">
      <div className="mx-auto max-w-xl">
        <Link href="/" className="mb-8 inline-flex items-center text-sm text-stone-500 hover:text-stone-700">
          ← Back
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-900">Start Your Project</h1>
          <p className="mt-2 text-stone-500">
            Tell us about your project and book an initial walkthrough. No commitment required.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="clientName">Full Name *</Label>
              <Input id="clientName" name="clientName" required placeholder="Jane Smith" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="clientEmail">Email *</Label>
              <Input id="clientEmail" name="clientEmail" type="email" required placeholder="jane@example.com" />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="clientPhone">Phone</Label>
              <Input id="clientPhone" name="clientPhone" type="tel" placeholder="0400 000 000" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Site Address</Label>
              <Input id="address" name="address" placeholder="123 Main St, Suburb" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Tell us about your project</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="What are you looking to build or renovate? Any ideas, inspiration, or specific requirements?"
              className="min-h-[120px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="appointmentAt">Preferred Walkthrough Date & Time</Label>
            <Input
              id="appointmentAt"
              name="appointmentAt"
              type="datetime-local"
              min={new Date().toISOString().slice(0, 16)}
            />
            <p className="text-xs text-stone-400">We&apos;ll confirm or suggest an alternative.</p>
          </div>

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          )}

          <Button type="submit" disabled={loading} size="lg" className="w-full">
            {loading ? "Submitting…" : "Submit Enquiry"}
          </Button>
        </form>
      </div>
    </div>
  );
}
