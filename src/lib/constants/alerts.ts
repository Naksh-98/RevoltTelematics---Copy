import type { AlertCategory } from "@/types/alerts";

export const categoryFilters: { key: AlertCategory | "all"; label: string; dot?: string }[] = [
  { key: "all", label: "All Alerts" },
  { key: "bms", label: "BMS Alerts", dot: "bg-error" },
  { key: "geofence", label: "Geofence", dot: "bg-primary" },
  { key: "controller", label: "Thermal Warnings", dot: "bg-amber-500" },
  { key: "soc", label: "Low SoC", dot: "bg-outline" },
];

export const ruleBuilder = {
  metrics: [
    { label: "BMS_Cell_V_Delta (0x18FF50E5)", signal: "bms.cell_delta_mv", unit: "mV", def: 150 },
    { label: "MCU_Inverter_Temp (0x0CF11E05)", signal: "controller.temp_c", unit: "°C", def: 75 },
    { label: "IMU_G_Force_Z (0x18FEE6EE)", signal: "imu.g_force_z", unit: "g", def: 4.2 },
    { label: "GPS_Fence_Breach (Geodesic)", signal: "gps.fence_distance_m", unit: "m", def: 250 },
  ],
  severities: [
    { value: "Critical", label: "Critical (P1)" },
    { value: "Warning", label: "Warning (P2)" },
    { value: "Info", label: "Information (P3)" },
  ],
  targets: [
    { label: "Slack #fleet-ops", checked: true },
    { label: "PagerDuty", checked: true },
    { label: "SMS", checked: false },
    { label: "Webhook", checked: false },
    { label: "Audit Log", checked: false },
  ],
};
