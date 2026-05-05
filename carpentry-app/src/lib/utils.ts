import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCents(cents: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatCentsRange(minCents: number, maxCents: number): string {
  if (minCents === maxCents) return formatCents(minCents);
  return `${formatCents(minCents)} – ${formatCents(maxCents)}`;
}

export const STAGE_LABELS: Record<string, string> = {
  LEAD: "Lead",
  ESTIMATE: "Estimate",
  QUOTED: "Quoted",
  CONTRACTED: "Contracted",
  IN_PROGRESS: "In Progress",
  COMPLETE: "Complete",
};

export const STAGE_ORDER = [
  "LEAD",
  "ESTIMATE",
  "QUOTED",
  "CONTRACTED",
  "IN_PROGRESS",
  "COMPLETE",
];
