import "server-only";
import { cache } from "react";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CurrentUser, FleetSummary } from "@/types/fleet";

/** Used by both the header and the sidebar; `cache` makes that one call per page load. */
export const getFleetSummary = cache(() => api.get<FleetSummary>(endpoints.fleetSummary));
export const getCurrentUser = () => api.get<CurrentUser>(endpoints.me);
