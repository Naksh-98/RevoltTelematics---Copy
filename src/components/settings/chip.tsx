const tones = {
  sky: "border-sky-200/70 bg-sky-50 text-sky-700",
  indigo: "border-indigo-200/70 bg-indigo-50 text-indigo-700",
  emerald: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200/70 bg-amber-50 text-amber-700",
  purple: "border-purple-200/70 bg-purple-50 text-purple-700",
  rose: "border-rose-200/70 bg-rose-50 text-rose-700",
  slate: "border-slate-200/80 bg-slate-50 text-slate-700",
};
export type Tone = keyof typeof tones;

export function Chip({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}

const roleTones: Record<string, Tone> = { admin: "sky", "awev-service": "indigo", quality: "emerald", rnd: "amber", testing: "purple" };
export const roleTone = (roleId: string): Tone => roleTones[roleId] ?? "slate";
