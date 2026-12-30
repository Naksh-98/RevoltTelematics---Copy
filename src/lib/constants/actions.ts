export const actionTypes = ["BULK_FIRMWARE_OTA", "PARAM_CONFIG_SYNC", "CAN_LOG_EXTRACT", "BATTERY_CALIBRATE"] as const;

export const hardwareRevisions = [
  { value: "REV-C2", label: "REV-C2 (Automotive Gateway V3)" },
  { value: "REV-B", label: "REV-B (Telematics Hub Legacy)" },
  { value: "REV-D1", label: "REV-D1 (Heavy Commercial OBD-II)" },
];

export const scheduleOptions = {
  types: [
    { value: "BULK_FIRMWARE_OTA", label: "BULK_FIRMWARE_OTA (Over-The-Air Flashing)" },
    { value: "PARAM_CONFIG_SYNC", label: "PARAM_CONFIG_SYNC (CAN Filter Rules Sync)" },
    { value: "CAN_LOG_EXTRACT", label: "CAN_LOG_EXTRACT (High Frequency Diagnostic Dump)" },
    { value: "BATTERY_CALIBRATE", label: "BATTERY_CALIBRATE (BMS State-of-Charge Recalibration)" },
  ],
};
