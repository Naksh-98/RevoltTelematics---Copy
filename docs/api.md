# API layer

```
page (server) ─► services/* ─► client.ts ─► backend        reads
browser ─► server-actions/* ─► services/* ─► client.ts     writes
                                   └─ API_MODE=mock ─► mock/router.ts (in memory)
```

| Path | Purpose |
|---|---|
| `src/lib/api/config.ts` | Environment settings |
| `src/lib/api/session-cookie.ts` | Session cookie name |
| `src/lib/api/client.ts` | The only code that calls the backend: token, timeout, read retry, errors |
| `src/lib/api/errors.ts` | `ApiError` and the text shown to users |
| `src/lib/api/endpoints.ts` | Every backend path |
| `src/proxy.ts` | Sends visitors without a session cookie to `/login` |
| `src/lib/api/services/` | One function per backend call. Convert backend shapes to screen types here |
| `src/lib/api/mock/` | Demo backend answering the same paths |
| `src/server-actions/` | Writes the browser can call; return `{ ok, data }` or `{ ok, error }` |
| `src/hooks/use-api-action.ts` | Runs a write, shows errors, ignores double clicks |
| `src/types/` | Data shapes shared by all of the above |
| `src/lib/constants/` | Fixed UI options (filters, menus) |

## Connect a real backend

1. Copy `.env.example` to `.env.local`; set `API_MODE=live` and `API_BASE_URL`.
2. Correct the paths in `endpoints.ts`.
3. Where a response differs from `src/types`, convert it in the matching service.
4. Check sign-in (below) against the backend's real login response.

## Sign-in

`/login` posts to `/auth/login` and keeps the returned token in an httpOnly cookie named `session` (`Secure` in production, so serve the site over HTTPS). Every other call sends it as `Authorization: Bearer <token>`. With "Remember this device" the cookie lasts `expiresIn` seconds; otherwise until the browser closes.

A 401 on a read opens `/login`; a 401 on a write shows a message, so an open form is not lost.

With `API_MODE=mock` the only account is `user@dummy.com` / `User@123` (`mock/data/settings.ts`). In that mode any `session` cookie is accepted: it protects nothing.

The backend must limit repeated login and reset attempts, and answer `/auth/forgot-password` the same way whether or not the account exists. The page that the reset email links to is not built yet.

The backend must check the user's permissions on every request. Hiding a button is not protection.

## Add a call

Type in `src/types` → path in `endpoints.ts` → function in `services/` → mock route in `mock/router.ts` → for writes, a function in `src/server-actions/`.

## Expected endpoints

This is a proposal taken from what the screens need, not an agreed contract. Response types are in `src/types`.

| Method and path | Body | Returns |
|---|---|---|
| GET `/health` | no token | any 2xx |
| POST `/auth/login` | `Credentials`, no token | `LoginResponse`, 401 if wrong |
| POST `/auth/logout` | | empty; revoke the token |
| POST `/auth/forgot-password` | `{ email }`, no token | empty |
| GET `/me` | | `CurrentUser` |
| GET `/fleet/summary` | | `FleetSummary` |
| GET `/devices` | | `DeviceList` |
| GET `/devices/summary` | | `DeviceSummary` |
| POST `/devices` | `NewDeviceInput` | `Device` |
| POST `/devices/commands` | `{ command, deviceIds }` | `CommandReceipt` |
| GET `/devices/:id/telemetry?range=6h` | | `VehicleTelemetry` |
| GET `/telemetry-fields` | | `TelemetryField[]`: every value a panel can show |
| GET `/series?devices=a,b&fields=x,y&from=&to=` | | `FieldSeries[]`; times in ms; no `devices` means the whole fleet; thin out to a few hundred points per field; skip unknown fields |
| GET `/logs?devices=&from=&to=` | | `LogEntry[]`, newest first, at most 500 |
| GET `/sessions?devices=&from=&to=` | | `DeviceSession[]` |
| GET `/devices/last-seen` | | `LastSeen[]` |
| GET, POST `/dashboards` | `DashboardInput` | `CustomDashboard[]` / `CustomDashboard` |
| PATCH, DELETE `/dashboards/:id` | changed fields | `CustomDashboard` / empty; 403 without edit rights |
| GET `/dashboards/:id/versions` | | `DashboardVersion[]`, newest first; save one on every change |
| PATCH `/dashboards/:id/versions/:version` | `{ label }` | `DashboardVersion` |
| POST `/dashboards/:id/versions/:version/restore` | | `CustomDashboard`; adds a new version |
| GET `/alerts` | | `Alert[]` |
| GET `/alerts/metrics` | | `AlertMetricsData` |
| POST `/alerts/:id/acknowledge` | | `Alert` |
| PUT `/alerts/:id/mute` | `{ minutes }`, 0 unmutes | `Alert` |
| POST `/alerts/:id/ticket` | | `{ ticketId }` |
| GET `/alert-rules` | | `RuleList` |
| POST `/alert-rules` | `RuleInput` | `Rule` |
| PATCH `/alert-rules/:id` | changed fields | `Rule` |
| DELETE `/alert-rules/:id` | | empty |
| GET `/notification-settings` | | `NotificationSettingsData`, secrets masked |
| POST `/notification-settings/test` | `{ name }` | empty |
| GET `/actions` | | `ActionsOverview` |
| POST `/actions` | `ScheduleInput` | `FleetAction` |
| POST `/actions/:id/cancel`, `/retry` | | `FleetAction` |
| GET `/firmware` | | `Firmware[]` |
| POST `/firmware` | multipart: `file`, `version`, `hardware`, `notes` | `Firmware` |
| PATCH `/firmware/:version` | `{ enabled }` | `Firmware` |
| GET `/dbc-files` | | `DbcProfile[]` |
| GET `/dbc-files/stats` | | `DbcStat[]` |
| POST `/dbc-files` | `DbcProfile` | `DbcProfile` |
| PUT `/dbc-files/:file` | `DbcProfile` | `DbcProfile` |
| DELETE `/dbc-files/:file` | | empty |
| GET `/can-messages` | | `CanMessageList` |
| GET, PATCH `/workspace` | `WorkspaceSettings` without `workspaceId` | `WorkspaceSettings` |
| GET, POST `/users`, `/roles`, `/streams`, `/metadata-fields`, `/session-types` | `SettingsInputs` | list / empty |
| PATCH, DELETE the same paths + `/:id` | `SettingsInputs` | empty |
| GET `/api-keys` | | `ApiKey[]`, never the full key |
| POST `/api-keys` | `{ name, scope }` | `CreatedApiKey`, full key this once |
| DELETE `/api-keys/:id` | | empty |

Errors: a 4xx/5xx status with `{ "message": "..." }`. The message of a 4xx is shown to the user, so write it for them.

## Custom dashboards

- The backend decides who sees and edits a dashboard from `owners`, `viewers`, `hideFromAdmins` and its creator, and returns `canEdit`. The screen only hides buttons.
- It must also check panels before saving: a web page panel's `url` has to start with `https://` and must not be this site.
- Panel types and their settings are in `src/lib/constants/panels.ts`. Time ranges are text, explained in `src/lib/time-range.ts`.
- Fleet panels are calculated from `/series` for all devices. For a large fleet, have the backend calculate the totals instead.
- Map panels load pictures from OpenStreetMap, which sees roughly where the viewer is looking. Its free server is for light use; set a paid one in `mapTiles` for production.
