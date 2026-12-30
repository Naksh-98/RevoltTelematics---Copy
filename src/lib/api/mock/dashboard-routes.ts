import "server-only";
import { randomUUID } from "node:crypto";
import { ApiError } from "@/lib/api/errors";
import { parseRange } from "@/lib/time-range";
import type { CustomDashboard, DashboardInput } from "@/types/dashboard";
import type { StoredDashboard } from "./data/dashboards";
import { demoLogin } from "./data/settings";
import type { Handler } from "./router";
import { store } from "./store";

const MAX_VERSIONS = 50;

const me = () => store.users.find((u) => u.id === demoLogin.userId) ?? store.users[0];
const isAdmin = (d: StoredDashboard) => me().roleId === "admin" && !d.hideFromAdmins;
const canEdit = (d: StoredDashboard) => d.createdBy === me().id || isAdmin(d) || d.owners.includes(me().roleId);
const canView = (d: StoredDashboard) => canEdit(d) || d.viewers.includes(me().roleId) || (d.viewers.length === 0 && !d.hideFromAdmins);

const toInput = ({ id: _id, createdBy: _createdBy, ...input }: StoredDashboard): DashboardInput => input;
const toResponse = ({ createdBy: _createdBy, ...d }: StoredDashboard, editable: boolean): CustomDashboard => ({ ...d, canEdit: editable });

const versionsOf = (id: string) => (store.dashboardVersions[id] ??= []);

function addVersion(d: StoredDashboard, label = "") {
  const versions = versionsOf(d.id);
  versions.unshift({ id: randomUUID(), label, savedAt: new Date().toISOString(), savedBy: me().name, dashboard: structuredClone(toInput(d)) });
  versions.splice(MAX_VERSIONS);
}

/** A dashboard the user may not see looks the same as one that does not exist. */
function findEditable(id: string): StoredDashboard {
  const d = store.dashboards.find((x) => x.id === id && canView(x));
  if (!d) throw new ApiError(404, "Not found");
  if (!canEdit(d)) throw new ApiError(403, "Not allowed");
  // Sample dashboards start without history.
  if (versionsOf(id).length === 0) addVersion(d, "Original");
  return d;
}

function findVersion(dashboardId: string, versionId: string) {
  const version = versionsOf(dashboardId).find((v) => v.id === versionId);
  if (!version) throw new ApiError(404, "Not found");
  return version;
}

function check(d: DashboardInput, id?: string) {
  const invalid = (message: string) => new ApiError(400, message, true);
  if (!d.name.trim()) throw invalid("Enter a name");
  if (store.dashboards.some((x) => x.id !== id && x.name.toLowerCase() === d.name.trim().toLowerCase())) throw new ApiError(409, `${d.name} already exists`, true);
  if ([d.defaultRange, ...d.savedRanges.map((r) => r.range)].some((r) => !parseRange(r, Date.now()))) throw invalid("That time range is not valid");
  if (d.panels.some((p) => p.type === "iframe" && !p.options.url?.startsWith("https://"))) throw invalid("A web page address must start with https://");
}

export const dashboardRoutes: Record<string, Handler> = {
  "GET /dashboards": () => store.dashboards.filter(canView).map((d) => toResponse(d, canEdit(d))),
  "POST /dashboards": ({ body }) => {
    const input = body as DashboardInput;
    check(input);
    const created: StoredDashboard = { ...input, id: randomUUID(), createdBy: me().id };
    store.dashboards.push(created);
    addVersion(created, "Created");
    return toResponse(created, true);
  },
  "PATCH /dashboards/:id": ({ params: [id], body }) => {
    const d = findEditable(id);
    const { id: _id, createdBy, ...rest } = d;
    const next = { ...rest, ...(body as Partial<DashboardInput>) };
    check(next, id);
    Object.assign(d, next, { id, createdBy });
    addVersion(d);
    return toResponse(d, canEdit(d));
  },
  "DELETE /dashboards/:id": ({ params: [id] }) => {
    store.dashboards.splice(store.dashboards.indexOf(findEditable(id)), 1);
    delete store.dashboardVersions[id];
    for (const d of store.dashboards) d.links = d.links.filter((l) => l !== id);
  },
  "GET /dashboards/:id/versions": ({ params: [id] }) => {
    findEditable(id);
    return versionsOf(id);
  },
  "PATCH /dashboards/:id/versions/:version": ({ params: [id, version], body }) => {
    findEditable(id);
    return Object.assign(findVersion(id, version), { label: (body as { label: string }).label.trim() });
  },
  "POST /dashboards/:id/versions/:version/restore": ({ params: [id, versionId] }) => {
    const d = findEditable(id);
    const version = findVersion(id, versionId);
    check(version.dashboard, id);
    Object.assign(d, structuredClone(version.dashboard));
    addVersion(d, `Restored from ${version.label || version.savedAt.slice(0, 16).replace("T", " ")}`);
    return toResponse(d, canEdit(d));
  },
};
