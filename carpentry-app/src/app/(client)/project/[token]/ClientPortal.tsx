"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCents, formatCentsRange } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

type EstimateOption = {
  id: string;
  label: string;
  description: string | null;
  category: string;
  minCents: number;
  maxCents: number;
  defaultOn: boolean;
};

type LineItem = { label: string; description?: string; amountCents: number };

type Quote = {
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
  stage: string;
  photos: string;
  appointmentAt: string | null;
  estimateOptions: EstimateOption[];
  estimateNotes: string | null;
  quote: Quote | null;
  depositPaidAt: string | null;
};

function StageTracker({ stage }: { stage: string }) {
  const stages = [
    { key: "LEAD", label: "Enquiry" },
    { key: "ESTIMATE", label: "Estimate" },
    { key: "QUOTED", label: "Quote" },
    { key: "CONTRACTED", label: "Deposit" },
    { key: "IN_PROGRESS", label: "In Progress" },
    { key: "COMPLETE", label: "Complete" },
  ];
  const current = stages.findIndex((s) => s.key === stage);

  return (
    <div className="flex items-center gap-0">
      {stages.map((s, i) => (
        <div key={s.key} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                i < current
                  ? "bg-amber-700 text-white"
                  : i === current
                  ? "bg-amber-700 text-white ring-2 ring-amber-300"
                  : "bg-stone-200 text-stone-400"
              }`}
            >
              {i < current ? "✓" : i + 1}
            </div>
            <span className={`mt-1 text-xs ${i === current ? "font-semibold text-amber-700" : "text-stone-400"}`}>
              {s.label}
            </span>
          </div>
          {i < stages.length - 1 && (
            <div className={`h-0.5 w-8 ${i < current ? "bg-amber-700" : "bg-stone-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

function EstimateView({ project }: { project: Project }) {
  const [selected, setSelected] = useState<Set<string>>(
    new Set(project.estimateOptions.filter((o) => o.defaultOn).map((o) => o.id))
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const activeOptions = project.estimateOptions.filter((o) => selected.has(o.id));
  const totalMin = activeOptions.reduce((s, o) => s + o.minCents, 0);
  const totalMax = activeOptions.reduce((s, o) => s + o.maxCents, 0);

  const categories = Array.from(new Set(project.estimateOptions.map((o) => o.category)));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Interactive Price Estimate</CardTitle>
          <p className="text-sm text-stone-500">
            Toggle options to see how they affect the price range. This is a ballpark estimate — not a contract.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {categories.map((cat) => (
            <div key={cat}>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">{cat}</h4>
              <div className="space-y-2">
                {project.estimateOptions
                  .filter((o) => o.category === cat)
                  .map((option) => {
                    const on = selected.has(option.id);
                    return (
                      <button
                        key={option.id}
                        onClick={() => toggle(option.id)}
                        className={`flex w-full items-start justify-between rounded-lg border px-4 py-3 text-left transition ${
                          on
                            ? "border-amber-400 bg-amber-50"
                            : "border-stone-200 bg-white hover:border-stone-300"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
                              on ? "border-amber-600 bg-amber-600" : "border-stone-300"
                            }`}
                          >
                            {on && <span className="text-xs text-white">✓</span>}
                          </div>
                          <div>
                            <p className="font-medium text-stone-800">{option.label}</p>
                            {option.description && (
                              <p className="text-sm text-stone-500">{option.description}</p>
                            )}
                          </div>
                        </div>
                        <span className="ml-4 shrink-0 text-sm font-medium text-stone-600">
                          +{formatCentsRange(option.minCents, option.maxCents)}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}

          {project.estimateNotes && (
            <div className="rounded-lg bg-stone-50 px-4 py-3 text-sm text-stone-600">
              <p className="font-medium text-stone-700">Notes</p>
              <p className="mt-1">{project.estimateNotes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500">Estimated Total Range</p>
              <p className="text-3xl font-bold text-stone-900">
                {formatCentsRange(totalMin, totalMax)}
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Indicative only · Materials &amp; scope locked in at formal quote stage
              </p>
            </div>
            <Badge variant="warning">Estimate</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuoteView({ project, onAccept }: { project: Project; onAccept: () => void }) {
  const quote = project.quote!;
  const lineItems: LineItem[] = JSON.parse(quote.lineItems);
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    setLoading(true);
    const res = await fetch(`/api/client/project/${project.token}/accept`, { method: "POST" });
    if (res.ok) {
      const { url } = await res.json();
      window.location.href = url;
    } else {
      setLoading(false);
    }
  };

  const accepted = !!quote.acceptedAt;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Formal Quote &amp; Design Brief</CardTitle>
            {accepted ? (
              <Badge variant="success">Accepted</Badge>
            ) : (
              <Badge variant="info">Awaiting Acceptance</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {quote.scope && (
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">Scope of Work</h4>
              <p className="text-sm text-stone-700 whitespace-pre-wrap">{quote.scope}</p>
            </div>
          )}

          {quote.materials && (
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">Materials</h4>
              <p className="text-sm text-stone-700 whitespace-pre-wrap">{quote.materials}</p>
            </div>
          )}

          {quote.timeline && (
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">Timeline</h4>
              <p className="text-sm text-stone-700 whitespace-pre-wrap">{quote.timeline}</p>
            </div>
          )}

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Line Items</h4>
            <div className="divide-y divide-stone-100 rounded-lg border border-stone-200">
              {lineItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-stone-800">{item.label}</p>
                    {item.description && <p className="text-xs text-stone-500">{item.description}</p>}
                  </div>
                  <span className="text-sm font-medium text-stone-700">{formatCents(item.amountCents)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-stone-50 px-4 py-3">
                <span className="font-semibold text-stone-900">Total</span>
                <span className="text-lg font-bold text-stone-900">{formatCents(quote.totalCents)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-amber-900">50% Deposit to Commence</p>
                <p className="text-sm text-amber-700">Due on acceptance of quote</p>
              </div>
              <span className="text-2xl font-bold text-amber-900">{formatCents(quote.depositCents)}</span>
            </div>
          </div>

          {quote.terms && (
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">Terms &amp; Conditions</h4>
              <p className="text-xs text-stone-500 whitespace-pre-wrap">{quote.terms}</p>
            </div>
          )}

          {!accepted && (
            <div className="flex flex-col gap-3 rounded-lg border border-stone-200 bg-stone-50 px-4 py-4">
              <p className="text-sm text-stone-600">
                By clicking &quot;Accept &amp; Pay Deposit&quot; you agree to the quote above and authorize the 50% deposit payment.
              </p>
              <Button onClick={handleAccept} disabled={loading} size="lg">
                {loading ? "Redirecting to payment…" : `Accept & Pay Deposit · ${formatCents(quote.depositCents)}`}
              </Button>
            </div>
          )}

          {accepted && project.depositPaidAt && (
            <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3">
              <p className="font-medium text-green-800">Deposit paid — your project is confirmed!</p>
              <p className="text-sm text-green-700 mt-0.5">
                Paid on {new Date(project.depositPaidAt).toLocaleDateString()}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ClientPortal({ project }: { project: Project }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const paymentStatus = searchParams.get("payment");
  const isNew = searchParams.get("new") === "1";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [photos, setPhotos] = useState<string[]>(JSON.parse(project.photos));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    const form = new FormData();
    Array.from(files).forEach((f) => form.append("files", f));
    const res = await fetch(`/api/uploads?token=${project.token}`, {
      method: "POST",
      body: form,
    });
    if (res.ok) {
      const { urls } = await res.json();
      setPhotos((prev) => [...prev, ...urls]);
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const stage = project.stage;
  const showEstimate = ["ESTIMATE", "QUOTED", "CONTRACTED", "IN_PROGRESS", "COMPLETE"].includes(stage);
  const showQuote = ["QUOTED", "CONTRACTED", "IN_PROGRESS", "COMPLETE"].includes(stage);

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="border-b border-stone-200 bg-white px-4 py-4">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-stone-400 uppercase tracking-wider">Project Portal</p>
              <h1 className="text-xl font-bold text-stone-900">{project.clientName}</h1>
            </div>
          </div>
          <div className="overflow-x-auto pb-1">
            <StageTracker stage={stage} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-4 py-8 space-y-8">
        {paymentStatus === "success" && (
          <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-4">
            <p className="font-semibold text-green-800">Payment successful!</p>
            <p className="text-sm text-green-700 mt-0.5">
              Your deposit has been received. We&apos;ll be in touch shortly.
            </p>
          </div>
        )}

        {paymentStatus === "cancelled" && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-4">
            <p className="font-semibold text-amber-800">Payment cancelled</p>
            <p className="text-sm text-amber-700 mt-0.5">
              You can return to pay when you&apos;re ready.
            </p>
          </div>
        )}

        {isNew && stage === "LEAD" && (
          <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-4">
            <p className="font-semibold text-blue-800">Enquiry received!</p>
            <p className="text-sm text-blue-700 mt-0.5">
              We&apos;ll be in touch to confirm your walkthrough appointment.
              Bookmark this page — it&apos;s your project portal.
            </p>
          </div>
        )}

        {/* Stage 1: Lead — awaiting walkthrough */}
        {stage === "LEAD" && (
          <Card>
            <CardHeader>
              <CardTitle>Enquiry Received</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-stone-600">
                Thanks for reaching out! We&apos;ll review your enquiry and confirm your walkthrough appointment shortly.
              </p>
              {project.appointmentAt && (
                <div className="rounded-lg bg-stone-50 border border-stone-200 px-4 py-3">
                  <p className="text-sm font-medium text-stone-700">Requested Walkthrough</p>
                  <p className="text-stone-900">
                    {new Date(project.appointmentAt).toLocaleString("en-AU", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Photo upload — available at all stages */}
        <Card>
          <CardHeader>
            <CardTitle>Site Photos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-stone-500">
              Upload photos of your space to help us understand the project scope.
            </p>
            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {photos.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Site photo ${i + 1}`}
                    className="h-24 w-full rounded-md object-cover"
                  />
                ))}
              </div>
            )}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleUpload}
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "Uploading…" : "Upload Photos"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stage 2: Interactive estimate */}
        {showEstimate && project.estimateOptions.length > 0 && (
          <EstimateView project={project} />
        )}

        {/* Stage 3: Formal quote */}
        {showQuote && project.quote && (
          <QuoteView project={project} onAccept={() => router.refresh()} />
        )}
      </div>
    </div>
  );
}
