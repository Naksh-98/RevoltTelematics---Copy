import type { CanMessage, DbcProfile, DbcStat } from "@/types/dbc";
import { withCrc } from "@/lib/can";

export const dbcStats: DbcStat[] = [
  { label: "Loaded DBC Profiles", value: "6", valueSuffix: "Active", badge: "Active Sync", right: "8 Stored", footLeft: "100% Validated", footRight: "CAN 2.0B / FD" },
  { label: "Decoded CAN Messages", value: "142", icon: "alt_route", right: "+12 this wk", footLeft: "Frame Rates", footRight: "10ms – 1000ms" },
  { label: "Total Decoded Signals", value: "894", badge: "Matrix", right: "99.4% mapped", footLeft: "Linear / Multiplexed", footRight: "822 / 72" },
  { label: "Vehicle Models Mapped", value: "4", valueSuffix: "OEMs", icon: "electric_scooter", right: "1,420 Units", footLeft: "Ather, Hero, Ola, UDS", footRight: "Live Feed" },
];

export const dbcProfiles: Omit<DbcProfile, "source">[] = [
  { file: "Ather_450X_Gen3_CAN20B.dbc", version: "v3.2", description: "Ather 450X Gen 3 Platform Matrix", platform: "Ather Energy 450X", status: "Active", checksum: "CRC8 J1850 Valid", messages: 48, signals: 312, parseNote: "100% Parsed", bus: "CAN 2.0B", baud: "500 kbps", icon: "two_wheeler", units: "850 Units", fleet: "Fleet Cluster Alpha", testMessageId: "0x18FF50E1" },
  { file: "Hero_Vida_V1_Telemetry_v2.1.dbc", version: "v2.1", description: "Hero Vida EV Removable Dual-Battery", platform: "Hero MotoCorp (Vida V1)", status: "Active", checksum: "CRC8 SAE J1850", messages: 36, signals: 220, parseNote: "Multiplexed Bat1/Bat2", bus: "CAN 2.0B", baud: "500 kbps", icon: "electric_meter", units: "310 Units", fleet: "Vida Tier-2 Pilot", testMessageId: "0x0C04F032" },
  { file: "Ola_S1_Pro_CAN_Matrix_rev4.dbc", version: "rev4", description: "Ola S1 Pro Gen2 Powertrain & BMS", platform: "Ola Electric (S1 Pro)", status: "Active", checksum: "Custom XOR Hash", messages: 52, signals: 340, parseNote: "Includes MoveOS 4.x", bus: "CAN FD", baud: "2 Mbps Data", icon: "moped", units: "260 Units", fleet: "Hub Fleet Metro", testMessageId: "0x181050F4" },
  { file: "Custom_Diagnostic_UDS_OBD2.dbc", version: "ISO-14229", description: "Unified Diagnostic Services & Standard PIDs", platform: "Generic ISO 14229 / SAE J1979", status: "Testing", checksum: "ISO-TP Standard", messages: 18, signals: 84, parseNote: "Diagnostics Only", bus: "CAN 2.0B", baud: "500 kbps", icon: "science", units: "Testing Lab", fleet: "Engineering Bench", testMessageId: "0x08F00210" },
];

export const canMessages: CanMessage[] = [
  {
    id: "0x18FF50E1",
    name: "BMS_Telemetry_1",
    cycle: "20ms",
    dlc: 8,
    summary: "4 Decoded Signals",
    transmitter: "ECU_BMS_MAIN",
    standard: "Standard J1939-21",
    sample: withCrc([0x0a, 0x28, 0x01, 0xe8, 0xa8, 0x46, 0x00]),
    signals: [
      { name: "BMS_Pack_Voltage", description: "Battery Traction Pack High-Voltage", startBit: 0, length: 16, endianness: "Motorola (BE)", signed: false, factor: 0.1, offset: 0, min: 0, max: 500, unit: "V", note: "Nominal Operating Range" },
      { name: "BMS_Pack_Current", description: "Net discharge (+) / regen (-) rate", startBit: 16, length: 16, endianness: "Motorola (BE)", signed: true, factor: 0.1, offset: 0, min: -500, max: 500, unit: "A", note: "Acceleration Draw" },
      { name: "BMS_SOC_Pct", description: "Calculated State-of-Charge Percentage", startBit: 32, length: 8, endianness: "Intel (LE)", signed: false, factor: 0.5, offset: 0, min: 0, max: 100, unit: "%", note: "State of Health 98%" },
      { name: "BMS_Max_Cell_Temp", description: "NTC Thermistor Hotspot Measurement", startBit: 40, length: 8, endianness: "Intel (LE)", signed: false, factor: 1, offset: -40, min: -40, max: 125, unit: "°C", note: "Optimal Thermal Delta" },
    ],
  },
  {
    id: "0x0C04F032",
    name: "MCU_Status_Drive",
    cycle: "10ms",
    dlc: 8,
    summary: "Motor RPM, Torque, Inverter °C",
    transmitter: "ECU_MCU_INV",
    standard: "Proprietary 29-bit",
    sample: withCrc([0x12, 0x34, 0x02, 0x58, 0x6e, 0x03, 0x00]),
    signals: [
      { name: "MCU_Motor_RPM", description: "Rotor speed from resolver", startBit: 0, length: 16, endianness: "Motorola (BE)", signed: false, factor: 1, offset: 0, min: 0, max: 12000, unit: "rpm", note: "Cruise Band" },
      { name: "MCU_Torque_Nm", description: "Delivered shaft torque", startBit: 16, length: 16, endianness: "Motorola (BE)", signed: true, factor: 0.1, offset: 0, min: -300, max: 300, unit: "Nm", note: "Positive Drive" },
      { name: "MCU_Inverter_Temp", description: "IGBT module temperature", startBit: 32, length: 8, endianness: "Intel (LE)", signed: false, factor: 1, offset: -40, min: -40, max: 150, unit: "°C", note: "Below Derate (85°C)" },
      { name: "MCU_State", description: "Controller state machine (enum)", startBit: 40, length: 8, endianness: "Intel (LE)", signed: false, factor: 1, offset: 0, min: 0, max: 7, unit: "", note: "3 = DRIVE" },
    ],
  },
  {
    id: "0x181050F4",
    name: "VCU_Spatial_Vector",
    cycle: "50ms",
    dlc: 8,
    summary: "Roll, Pitch, Yaw & IMU Vector",
    transmitter: "ECU_VCU_IMU",
    standard: "Standard J1939-71",
    sample: withCrc([0x00, 0xfa, 0xff, 0x38, 0x01, 0x2c, 0x26]),
    signals: [
      { name: "VCU_Roll_Deg", description: "Lean angle (+ right)", startBit: 0, length: 16, endianness: "Motorola (BE)", signed: true, factor: 0.01, offset: 0, min: -60, max: 60, unit: "°", note: "Gentle Lean" },
      { name: "VCU_Pitch_Deg", description: "Nose up (+) / down (-)", startBit: 16, length: 16, endianness: "Motorola (BE)", signed: true, factor: 0.01, offset: 0, min: -30, max: 30, unit: "°", note: "Slight Descent" },
      { name: "VCU_Yaw_Rate", description: "Yaw rate about Z axis", startBit: 32, length: 16, endianness: "Motorola (BE)", signed: true, factor: 0.01, offset: 0, min: -150, max: 150, unit: "°/s", note: "Turning Right" },
      { name: "VCU_Accel_G", description: "Longitudinal acceleration", startBit: 48, length: 8, endianness: "Intel (LE)", signed: false, factor: 0.01, offset: 0, min: 0, max: 2.55, unit: "g", note: "Normal Ride" },
    ],
  },
  {
    id: "0x08F00210",
    name: "Charger_State",
    cycle: "100ms",
    dlc: 8,
    summary: "Pilot Duty, EVSE Amps, Relay Flag",
    transmitter: "ECU_OBC",
    standard: "IEC 61851 Pilot",
    sample: withCrc([0x32, 0x20, 0x00, 0xd2, 0x01, 0x00, 0x00]),
    signals: [
      { name: "OBC_Pilot_Duty", description: "Control pilot PWM duty", startBit: 0, length: 8, endianness: "Intel (LE)", signed: false, factor: 0.5, offset: 0, min: 0, max: 100, unit: "%", note: "25% → 16 A" },
      { name: "OBC_EVSE_Max_A", description: "Advertised EVSE current limit", startBit: 8, length: 8, endianness: "Intel (LE)", signed: false, factor: 1, offset: 0, min: 0, max: 80, unit: "A", note: "Type 2 AC" },
      { name: "OBC_Charge_Current", description: "Measured DC charge current", startBit: 16, length: 16, endianness: "Motorola (BE)", signed: false, factor: 0.1, offset: 0, min: 0, max: 100, unit: "A", note: "Bulk Phase" },
      { name: "OBC_Relay_Closed", description: "Main contactor feedback flag", startBit: 32, length: 8, endianness: "Intel (LE)", signed: false, factor: 1, offset: 0, min: 0, max: 1, unit: "", note: "1 = Closed" },
    ],
  },
];

export const hiddenMessageCount = 44;
