"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCents, STAGE_LABELS, STAGE_ORDER } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type EstimateOption = {
  id: string;
  label: string;
  description: string | null;
  category: string;
  minCents: number;
  maxCents: number;
  defaultOn: boolean;
  sortOrder: number;
};

type LineItem = { label: string; description?: string; amountCents: number };

type Quote = {
  id: string;
  totalCents: number;
  depositCents: number;
  lineItems: string;
  scope: string | null;
  materials: string | null;
  timeline: string | null;
  terms: string | null;
  acceptedAt: string | null;
};

type Project = {
  id: string;
  token: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  address: string | null;
  notes: string | null;
  stage: string;
  photos: string;
  appointmentAt: string | null;
  estimateNotes: string | null;
  estimateOptions: EstimateOption[];
  quote: Quote | null;
  depositPaidAt: string | null;
  depositAmountCents: number | null;
};

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";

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

function EstimateBuilder({ project, onSaved }: { project: Project; onSaved: () => void }) {
  const [options, setOptions] = useState<EstimateOption[]>(project.estimateOptions);
  const [estimateNotes, setEstimateNotes] = useState(project.estimateNotes ?? "");
  const [saving, setSaving] = useState(false);

  const [newOption, setNewOption] = useState({
    label: "",
    description: "",
    category: "general",
    minCents: "",
    maxCents: "",
    defaultOn: false,
  });

  async function addOption() {
    if (!newOption.label) return;
    setSaving(true);
    const res = await fetch(`/api/admin/projects/${project.id}/estimate-options`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newOption,
        minCents: Math.round(parseFloat(newOption.minCents || "0") * 100),
        maxCents: Math.round(parseFloat(newOption.maxCents || "0") * 100),
        sortOrder: options.length,
      }),
    });
    if (res.ok) {
      const opt = await res.json();
      setOptions((prev) => [...prev, opt]);
      setNewOption({ label: "", description: "", category: "general", minCents: "", maxCents: "", defaultOn: false });
    }
    setSaving(false);
  }

  async function removeOption(id: string) {
    await fetch(`/api/admin/projects/${project.id}/estimate-options`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId: id }),
    });
    setOptions((prev) => prev.filter((o) => o.id !== id));
  }

  async function saveNotes() {
    setSaving(true);
    await fetch(`/api/admin/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estimateNotes }),
    });
    setSaving(false);
    onSaved();
  }

  async function advanceToEstimate() {
    await fetch(`/api/admin/projects/${project.id}/stage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "ESTIMATE" }),
    });
    onSaved();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estimate Builder</CardTitle>
        <p className="text-sm text-stone-500">Add options the client can toggle to see price impact.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {options.length > 0 && (
          <div className="space-y-2">
            {options.map((opt) => (
              <div key={opt.id} className="flex items-start justify-between rounded-lg border border-stone-200 px-3 py-2">
                <div>
                  <p className="font-medium text-stone-800">{opt.label}</p>
                  {opt.description && <p className="text-xs text-stone-500">{opt.description}</p>}
                  <p className="text-xs text-stone-400">
                    {opt.category} · {formatCents(opt.minCents)}–{formatCents(opt.maxCents)}
                    {opt.defaultOn ? " · on by default" : ""}
                  </p>
                </div>
                <button
                  onClick={() => removeOption(opt.id)}
                  className="ml-2 text-xs text-red-400 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-lg border border-dashed border-stone-300 p-4 space-y-3">
          <p className="text-sm font-medium text-stone-700">Add Option</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-xs">Label *</Label>
              <Input
                value={newOption.label}
                onChange={(e) => setNewOption((p) => ({ ...p, label: e.target.value }))}
                placeholder="e.g. Timber species upgrade"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Category</Label>
              <Input
                value={newOption.category}
                onChange={(e) => setNewOption((p) => ({ ...p, category: e.target.value }))}
                placeholder="e.g. materials, finishes"
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Description</Label>
            <Input
              value={newOption.description}
              onChange={(e) => setNewOption((p) => ({ ...p, description: e.target.value }))}
              placeholder="Optional detail for the client"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs">Min Price ($)</Label>
              <Input
                type="number"
                value={newOption.minCents}
                onChange={(e) => setNewOption((p) => ({ ...p, minCents: e.target.value }))}
                placeholder="1000"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Max Price ($)</Label>
              <Input
                type="number"
                value={newOption.maxCents}
                onChange={(e) => setNewOption((p) => ({ ...p, maxCents: e.target.value }))}
                placeholder="1500"
              />
            </div>
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newOption.defaultOn}
                  onChange={(e) => setNewOption((p) => ({ ...p, defaultOn: e.target.checked }))}
                  className="rounded"
                />
                On by default
              </label>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={addOption} disabled={saving || !newOption.label}>
            Add Option
          </Button>
        </div>

        <div className="space-y-1.5">
          <Label>Estimate Notes (visible to client)</Label>
          <Textarea
            value={estimateNotes}
            onChange={(e) => setEstimateNotes(e.target.value)}
            placeholder="Any notes to accompany the estimate…"
          />
          <Button variant="outline" size="sm" onClick={saveNotes} disabled={saving}>
            Save Notes
          </Button>
        </div>

        {project.stage === "LEAD" && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
            <p className="text-sm text-amber-800 font-medium mb-2">
              Ready to share the estimate with the client?
            </p>
            <Button size="sm" onClick={advanceToEstimate}>
              Send Estimate to Client
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function QuoteBuilder({ project, onSaved }: { project: Project; onSaved: () => void }) {
  const [lineItems, setLineItems] = useState<LineItem[]>(
    project.quote ? JSON.parse(project.quote.lineItems) : []
  );
  const [fields, setFields] = useState({
    scope: project.quote?.scope ?? "",
    materials: project.quote?.materials ?? "",
    timeline: project.quote?.timeline ?? "",
    terms: project.quote?.terms ?? "Payment terms: 50% deposit upon acceptance, 50% on completion.\nAll prices include GST.",
  });
  const [newItem, setNewItem] = useState({ label: "", description: "", amountCents: "" });
  const [saving, setSaving] = useState(false);

  const total = lineItems.reduce((s, i) => s + i.amountCents, 0);

  function addItem() {
    if (!newItem.label || !newItem.amountCents) return;
    setLineItems((prev) => [
      ...prev,
      { label: newItem.label, description: newItem.description || undefined, amountCents: Math.round(parseFloat(newItem.amountCents) * 100) },
    ]);
    setNewItem({ label: "", description: "", amountCents: "" });
  }

  function removeItem(i: number) {
    setLineItems((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function saveQuote() {
    if (!lineItems.length) return;
    setSaving(true);
    await fetch(`/api/admin/projects/${project.id}/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lineItems, totalCents: total, ...fields }),
    });
    setSaving(false);
    onSaved();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quote Builder</CardTitle>
        <p className="text-sm text-stone-500">Build the formal quote. Saving will advance the project to Quoted.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-1.5">
          <Label>Scope of Work</Label>
          <Textarea
            value={fields.scope}
            onChange={(e) => setFields((p) => ({ ...p, scope: e.target.value }))}
            placeholder="Describe the full scope of the project…"
            className="min-h-[100px]"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Materials</Label>
          <Textarea
            value={fields.materials}
            onChange={(e) => setFields((p) => ({ ...p, materials: e.target.value }))}
            placeholder="Specific materials, finishes, and specifications…"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Timeline</Label>
          <Input
            value={fields.timeline}
            onChange={(e) => setFields((p) => ({ ...p, timeline: e.target.value }))}
            placeholder="e.g. 6–8 weeks from deposit"
          />
        </div>

        <div className="space-y-3">
          <Label>Line Items</Label>
          {lineItems.map((item, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border border-stone-200 px-3 py-2">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                {item.description && <p className="text-xs text-stone-500">{item.description}</p>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-stone-700">{formatCents(item.amountCents)}</span>
                <button onClick={() => removeItem(i)} className="text-xs text-red-400 hover:text-red-600">×</button>
              </div>
            </div>
          ))}

          <div className="rounded-lg border border-dashed border-stone-300 p-3 space-y-2">
            <div className="grid gap-2 sm:grid-cols-3">
              <Input
                value={newItem.label}
                onChange={(e) => setNewItem((p) => ({ ...p, label: e.target.value }))}
                placeholder="Item label"
              />
              <Input
                value={newItem.description}
                onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))}
                placeholder="Description (optional)"
              />
              <Input
                type="number"
                value={newItem.amountCents}
                onChange={(e) => setNewItem((p) => ({ ...p, amountCents: e.target.value }))}
                placeholder="Amount ($)"
              />
            </div>
            <Button variant="outline" size="sm" onClick={addItem}>Add Line Item</Button>
          </div>

          {lineItems.length > 0 && (
            <div className="flex justify-between rounded-lg bg-stone-50 px-3 py-2">
              <span className="font-semibold">Total</span>
              <span className="font-bold">{formatCents(total)}</span>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Terms &amp; Conditions</Label>
          <Textarea
            value={fields.terms}
            onChange={(e) => setFields((p) => ({ ...p, terms: e.target.value }))}
            className="min-h-[80px]"
          />
        </div>

        <Button onClick={saveQuote} disabled={saving || !lineItems.length}>
          {saving ? "Saving…" : project.quote ? "Update Quote" : "Save & Send Quote"}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function ProjectDetail({ project }: { project: Project }) {
  const router = useRouter();
  const [stage, setStage] = useState(project.stage);
  const photos: string[] = JSON.parse(project.photos);

  const portalUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/project/${project.token}`;

  async function changeStage(newStage: string) {
    await fetch(`/api/admin/projects/${project.id}/stage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    });
    setStage(newStage);
    router.refresh();
  }

  function refresh() {
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white px-4 py-3">
        <div className="mx-auto max-w-4xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-sm text-stone-500 hover:text-stone-900">
              ← Dashboard
            </Link>
            <span className="text-stone-300">/</span>
            <span className="font-semibold text-stone-900">{project.clientName}</span>
            <Badge variant={stageBadgeVariant(stage)}>{STAGE_LABELS[stage]}</Badge>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        {/* Client info & portal link */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Client Details</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-wider">Name</p>
                  <p className="font-medium">{project.clientName}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400 uppercase tracking-wider">Email</p>
                  <p><a href={`mailto:${project.clientEmail}`} className="text-amber-700 hover:underline">{project.clientEmail}</a></p>
                </div>
                {project.clientPhone && (
                  <div>
                    <p className="text-xs text-stone-400 uppercase tracking-wider">Phone</p>
                    <p>{project.clientPhone}</p>
                  </div>
                )}
                {project.address && (
                  <div>
                    <p className="text-xs text-stone-400 uppercase tracking-wider">Address</p>
                    <p>{project.address}</p>
                  </div>
                )}
                {project.appointmentAt && (
                  <div className="col-span-2">
                    <p className="text-xs text-stone-400 uppercase tracking-wider">Appointment</p>
                    <p>{new Date(project.appointmentAt).toLocaleString("en-AU", { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                )}
                {project.notes && (
                  <div className="col-span-2">
                    <p className="text-xs text-stone-400 uppercase tracking-wider">Notes</p>
                    <p className="text-stone-700 whitespace-pre-wrap">{project.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Stage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Select
                  value={stage}
                  onChange={(e) => changeStage(e.target.value)}
                >
                  {STAGE_ORDER.map((s) => (
                    <option key={s} value={s}>{STAGE_LABELS[s]}</option>
                  ))}
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Client Portal Link</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-stone-500 mb-2">Share this link with the client.</p>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={`/project/${project.token}`}
                    className="flex-1 rounded border border-stone-200 bg-stone-50 px-2 py-1 text-xs text-stone-600"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(`${window.location.origin}/project/${project.token}`)}
                    className="shrink-0 rounded border border-stone-200 bg-white px-2 py-1 text-xs text-stone-600 hover:bg-stone-50"
                  >
                    Copy
                  </button>
                </div>
              </CardContent>
            </Card>

            {project.depositPaidAt && (
              <Card>
                <CardContent className="pt-4">
                  <Badge variant="success">Deposit Paid</Badge>
                  <p className="mt-2 text-sm text-stone-600">
                    {formatCents(project.depositAmountCents ?? 0)} received on{" "}
                    {new Date(project.depositPaidAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Photos */}
        {photos.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Site Photos ({photos.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {photos.map((url, i) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                    <img src={url} alt={`Site photo ${i + 1}`} className="h-28 w-full rounded-md object-cover hover:opacity-90" />
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Estimate builder */}
        <EstimateBuilder project={project} onSaved={refresh} />

        {/* Quote builder */}
        {["ESTIMATE", "QUOTED", "CONTRACTED", "IN_PROGRESS", "COMPLETE"].includes(stage) && (
          <QuoteBuilder project={project} onSaved={refresh} />
        )}
      </div>
    </div>
  );
}
