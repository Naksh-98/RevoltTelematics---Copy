import { toOptions, type Field, type Option, type Values } from "@/components/ui/item-form";
import { defaultTimeRange, pollIntervals, timeRanges } from "@/lib/constants/dashboard";
import { deviceMetadata } from "@/lib/device-metadata";
import type { CustomDashboard, DashboardInput } from "@/types/dashboard";

const name: Field = { name: "name", label: "Name", placeholder: "e.g. Battery health" };
const description: Field = { name: "description", label: "Description", optional: true };
const timing: Field[] = [
  { name: "defaultRange", label: "Default Time Range", type: "select", options: toOptions([...timeRanges]), half: true },
  { name: "refreshSeconds", label: "Refresh", type: "select", options: pollIntervals.map((p) => ({ value: String(p.ms / 1000), label: p.label })), half: true },
];
const kind: Field = {
  name: "kind",
  label: "Shows",
  type: "choice",
  options: [
    { value: "device", label: "One device" },
    { value: "fleet", label: "Whole fleet" },
  ],
};

export const newDashboardFields: Field[] = [name, description, kind, ...timing];
export const newDashboardValues: Values = { name: "", description: "", kind: "device", defaultRange: defaultTimeRange, refreshSeconds: "15" };

const list = (value: string | undefined) => (value ? value.split(",") : []);
const toTiming = (v: Values) => ({ defaultRange: v.defaultRange, refreshSeconds: Number(v.refreshSeconds) });

export const newDashboard = (v: Values): DashboardInput => ({
  name: v.name,
  description: v.description,
  kind: v.kind === "fleet" ? "fleet" : "device",
  ...toTiming(v),
  lockRange: false,
  savedRanges: [],
  filterBy: [],
  showMetadata: [],
  links: [],
  owners: [],
  viewers: [],
  hideFromAdmins: false,
  panels: [],
});

/** Everything about a dashboard except its panels. The kind is fixed, because panels depend on it. */
export function settingsFields(dashboard: CustomDashboard, others: Option[], roles: Option[]): Field[] {
  const metadata = deviceMetadata.map((m) => ({ value: m.key, label: m.label }));
  return [
    name,
    description,
    ...timing,
    { name: "filterBy", label: "Filter Devices By", type: "checks", options: metadata },
    ...(dashboard.kind === "device" ? [{ name: "showMetadata", label: "Show Device Details", type: "checks" as const, options: metadata }] : []),
    { name: "links", label: "Links to Other Dashboards", type: "checks", options: others },
    { name: "owners", label: "Who Can Edit", type: "checks", options: roles, hint: "Besides you and admins." },
    { name: "viewers", label: "Who Can View", type: "checks", options: roles, hint: "Choose none to let everyone view." },
    {
      name: "flags",
      label: "More",
      type: "checks",
      options: [
        { value: "lockRange", label: "Keep the time range fixed" },
        { value: "hideFromAdmins", label: "Hide from admins" },
      ],
    },
  ];
}

export const toSettingsValues = (d: CustomDashboard): Values => ({
  name: d.name,
  description: d.description,
  defaultRange: d.defaultRange,
  refreshSeconds: String(d.refreshSeconds),
  filterBy: d.filterBy.join(","),
  showMetadata: d.showMetadata.join(","),
  links: d.links.join(","),
  owners: d.owners.join(","),
  viewers: d.viewers.join(","),
  flags: [d.lockRange && "lockRange", d.hideFromAdmins && "hideFromAdmins"].filter(Boolean).join(","),
});

export const fromSettingsValues = (v: Values): Partial<DashboardInput> => ({
  name: v.name,
  description: v.description,
  ...toTiming(v),
  filterBy: list(v.filterBy),
  showMetadata: list(v.showMetadata),
  links: list(v.links),
  owners: list(v.owners),
  viewers: list(v.viewers),
  lockRange: list(v.flags).includes("lockRange"),
  hideFromAdmins: list(v.flags).includes("hideFromAdmins"),
});
