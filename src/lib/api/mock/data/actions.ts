import type { Firmware, FleetAction, NodeRow, NodeState } from "@/types/actions";

export const actions: FleetAction[] = [
  { id: "ACT-2025-0891", type: "BULK_FIRMWARE_OTA", triggeredAt: "2025-02-18 13:45", triggeredBy: "sre-ops@telematics.corp", scope: 1200, scopeUnit: "vehicles", completed: 984, inProgress: 168, failed: 48, status: "In Progress" },
  { id: "ACT-2025-0888", type: "PARAM_CONFIG_SYNC", triggeredAt: "2025-02-17 09:12", triggeredBy: "can-bus-sec@telematics.corp", scope: 350, scopeUnit: "devices", completed: 350, inProgress: 0, failed: 0, status: "Success" },
  { id: "ACT-2025-0870", type: "CAN_LOG_EXTRACT", triggeredAt: "2025-02-16 22:30", triggeredBy: "telemetry-ai@auto.net", scope: 45, scopeUnit: "devices", completed: 45, inProgress: 0, failed: 0, status: "Success" },
  { id: "ACT-2025-0895", type: "PARAM_CONFIG_SYNC", triggeredAt: "2025-02-18 14:10", triggeredBy: "maint-lead@telematics.corp", scope: 80, scopeUnit: "devices", completed: 0, inProgress: 0, failed: 0, status: "Queued" },
];

export const activeExecution = {
  id: "ACT-2025-0891",
  title: "Bulk Firmware OTA v4.2.0-Patch",
  targetScope: "1,200 vehicles (VCU Tier 2)",
  triggeredBy: "sre-ops@telematics.corp",
  triggeredAt: "2025-02-18 13:45 UTC",
  failureCases: [
    { key: "TIMEOUT", label: "Timeout Disconnect", count: 24, icon: "timer_off" },
    { key: "CHECKSUM", label: "Checksum Mismatch", count: 16, icon: "fingerprint" },
    { key: "BATTERY", label: "Low Battery Lockout (<20%)", count: 8, icon: "battery_alert" },
  ],
  flightDetails: [
    { label: "CAN Protocol Channel", value: "ISO 14229 UDS (CAN FD 2.0)", note: "Bus Load Peak: 48.2%", tone: "text-primary" },
    { label: "Staging Retry Strategy", value: "Exponential Backoff (3x)", note: "Fallback: Dual-bank A/B Rollback", tone: "text-on-surface" },
    { label: "Bandwidth Consumption", value: "4.92 GB aggregate", note: "Avg 4.1MB / node cellular", tone: "text-secondary" },
    { label: "Safety Interlock Checks", value: "Ignition OFF & Handbrake ENG", note: "Lockout enforced on moving assets", tone: "text-secondary" },
  ],
};

export const stateCounts: Record<NodeState | "ALL", number> = {
  ALL: 1200,
  Completed: 984,
  Downloading: 112,
  Flashing: 40,
  Verification: 16,
  Failed: 48,
};

export const nodesByAction: Record<string, NodeRow[]> = {
  "ACT-2025-0891": [
    { imei: "863920048123901", tag: "TRUCK-089", updatedAt: "13:58:12 UTC", state: "Flashing", code: "0x00: FLASH_SECTOR_WRITING_OK", progress: 74 },
    { imei: "863920048123844", tag: "VAN-142", updatedAt: "13:58:04 UTC", state: "Downloading", code: "0x00: CHUNK_STREAM_STABLE", progress: 48 },
    { imei: "863920048123512", tag: "SUV-020", updatedAt: "13:58:20 UTC", state: "Verification", code: "0x00: SEC_BOOT_HASH_CALC", progress: 95 },
    { imei: "863920048123109", tag: "SEDAN-402", updatedAt: "13:56:45 UTC", state: "Completed", code: "0x00: FLASH_SUCCESS_REBOOT_ACK", progress: 100 },
    { imei: "863920048123999", tag: "BUS-014", updatedAt: "13:54:10 UTC", state: "Failed", code: "ERR_0x42: CHECKSUM_MISMATCH_ABORT", progress: 32 },
    { imei: "863920048123011", tag: "VAN-077", updatedAt: "13:51:00 UTC", state: "Failed", code: "ERR_0x31: LOW_SOC_LOCKOUT (18%)", progress: 0 },
    { imei: "863920048123420", tag: "TRUCK-112", updatedAt: "13:50:41 UTC", state: "Failed", code: "ERR_0x08: MQTT_SESSION_TIMEOUT", progress: 12 },
  ],
  "ACT-2025-0888": [
    { imei: "863920048120044", tag: "VAN-008", updatedAt: "09:14:02 UTC", state: "Completed", code: "0x00: PARAM_CRC_MATCH", progress: 100 },
    { imei: "863920048120187", tag: "SUV-133", updatedAt: "09:14:09 UTC", state: "Completed", code: "0x00: PARAM_CRC_MATCH", progress: 100 },
    { imei: "863920048120262", tag: "BUS-002", updatedAt: "09:14:31 UTC", state: "Completed", code: "0x00: PARAM_CRC_MATCH", progress: 100 },
  ],
  "ACT-2025-0870": [
    { imei: "863920048119901", tag: "TRUCK-031", updatedAt: "22:41:10 UTC", state: "Completed", code: "0x00: LOG_UPLOAD_COMPLETE (18.2 MB)", progress: 100 },
    { imei: "863920048119777", tag: "VAN-219", updatedAt: "22:43:55 UTC", state: "Completed", code: "0x00: LOG_UPLOAD_COMPLETE (11.7 MB)", progress: 100 },
  ],
  "ACT-2025-0895": [],
};

/** Which failure category each failed node belongs to (for the "Inspect" buttons). */
export const failureCategory: Record<string, string> = {
  "863920048123999": "CHECKSUM",
  "863920048123011": "BATTERY",
  "863920048123420": "TIMEOUT",
};

export const executionLog = [
  "[13:45:01.002 UTC] [DISPATCHER] Initiated bulk OTA sequence ACT-2025-0891",
  "[13:45:02.110 UTC] [GATEWAY] Validated SHA256 integrity check against firmware repo (v4.2.0-patch)",
  "[13:45:03.490 UTC] [BROKER] Broadcasting stage manifest to 1,200 fleet MQTT topics",
  "[13:45:15.820 UTC] [CAN-TX] Node 863920048123901 acknowledged pre-flash diagnostic handshake (0x10 UDS)",
  "[13:48:22.091 UTC] [CAN-TX] 984 nodes completed binary transfer without sector drop",
  "[13:50:11.450 UTC] [WARN] Node 863920048123999 reported checksum CRC32 mismatch on Sector #42",
  "[13:51:00.822 UTC] [ALERT] Node 863920048123011 lockout: Battery SOC 18% below threshold 20%",
  "[13:54:33.200 UTC] [TELEMETRY] Rolling A/B bootbank verification phase started for target batch #3",
  "[13:58:30.000 UTC] [HEARTBEAT] Telemetry stream live. Latency 18ms.",
];

export const actionPayload = {
  action_id: "ACT-2025-0891",
  action_type: "BULK_FIRMWARE_OTA",
  created_at: "2025-02-18T13:45:00.000Z",
  triggered_by: "sre-ops@telematics.corp",
  target_scope: { filter_type: "VCU_FAMILY_DYNAMIC", fleet_cluster: "TIER_2_COMMERCIAL", total_devices_evaluated: 1200 },
  ota_specification: {
    firmware_version: "v4.2.0-patch",
    binary_hash_sha256: "8e4b7c2901a1ef7394c03d2179836fa5b2f671b78912",
    transport_bus: "CAN_FD_ISO_14229",
    chunk_size_bytes: 1024,
    interlock_rules: { require_ignition_off: true, min_soc_battery_percentage: 20, max_vehicle_velocity_kmh: 0 },
  },
  retry_policy: { max_attempts: 3, backoff_multiplier_sec: 30 },
};

export const firmware: Firmware[] = [
  { version: "v4.2.0-patch", file: "vcu_firmware_rel_v4.2.0.bin", size: "4.2 MB", status: "Active", createdAt: "2025-02-14", createdBy: "dev-core", sha256: "8e4b7c2901a1ef7394c03d2179836fa5", enabled: true },
  { version: "v4.1.0-prod", file: "vcu_firmware_rel_v4.1.0.bin", size: "4.1 MB", status: "Testing", createdAt: "2025-01-20", createdBy: "release-eng", sha256: "3a890f5cb10178491de88f01bba2904c", enabled: false },
  { version: "v4.0.8-stable", file: "vcu_firmware_v4.0.8_legacy.bin", size: "3.9 MB", status: "Deprecated", createdAt: "2024-11-05", createdBy: "dev-core", sha256: "ff1098b671a938cbe200147bc480fa81", enabled: false },
];

export const scopes = [
  { id: "online", label: "All Online Vehicles (1,388)", count: 1388 },
  { id: "class-8", label: "Commercial Fleet Class 8 (420)", count: 420 },
  { id: "transit", label: "Municipal Transit Buses (180)", count: 180 },
  { id: "custom", label: "Custom IMEI Query Target", count: 25 },
];
