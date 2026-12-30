export type FleetSummary = {
  online: number;
  total: number;
  onlinePct: number;
  infrastructure: { label: string; value: string; tone?: "ok" }[];
};

export type CurrentUser = { name: string; title: string; initials: string; email: string; role: string };
