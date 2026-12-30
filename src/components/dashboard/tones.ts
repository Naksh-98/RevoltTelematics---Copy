import type { Tone } from "@/types/dashboard";

// Full class strings (not interpolated) so Tailwind can detect them.
export const iconTone: Record<Tone, string> = {
  emerald: "text-emerald-500",
  sky: "text-sky-500",
  amber: "text-amber-500",
  slate: "text-slate-400",
  indigo: "text-indigo-500",
  rose: "text-rose-500",
};

export const barTone: Record<Tone, string> = {
  emerald: "bg-emerald-500",
  sky: "bg-sky-500",
  amber: "bg-amber-400",
  slate: "bg-slate-400",
  indigo: "bg-indigo-500",
  rose: "bg-rose-500",
};

export const badgeTone: Record<Tone, string> = {
  emerald: "text-emerald-700 bg-emerald-50",
  sky: "text-sky-700 bg-sky-50",
  amber: "text-amber-700 bg-amber-50",
  slate: "text-slate-600 bg-slate-100",
  indigo: "text-indigo-700 bg-indigo-50",
  rose: "text-rose-700 bg-rose-50",
};

export const chipTone: Record<Tone, string> = {
  emerald: "text-emerald-700 bg-emerald-100/70",
  sky: "text-sky-700 bg-sky-100/70",
  amber: "text-amber-700 bg-amber-100/70",
  slate: "text-slate-600 bg-slate-200/60",
  indigo: "text-indigo-700 bg-indigo-100/70",
  rose: "text-rose-700 bg-rose-100/70",
};

export const peripheralIconTone: Record<Tone, string> = {
  emerald: "text-emerald-600",
  sky: "text-sky-600",
  amber: "text-amber-600",
  slate: "text-slate-400",
  indigo: "text-indigo-600",
  rose: "text-rose-600",
};

export const statTextTone: Record<Tone, string> = {
  emerald: "text-emerald-600",
  sky: "text-sky-600",
  amber: "text-amber-600",
  slate: "text-slate-800",
  indigo: "text-indigo-600",
  rose: "text-rose-600",
};
