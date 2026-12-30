export const uploadDefaults = {
  protocols: [
    { value: "CAN 2.0B", label: "CAN 2.0B (11-bit / 29-bit Extended)" },
    { value: "CAN FD", label: "CAN FD (Flexible Data-rate up to 64B)" },
    { value: "J1939", label: "SAE J1939 Heavy Duty Telematics" },
  ],
  bauds: [
    { value: "500 kbps", label: "500 kbps (High Speed standard)" },
    { value: "250 kbps", label: "250 kbps (Standard Commercial)" },
    { value: "1 Mbps", label: "1 Mbps (High Throughput / FD)" },
  ],
};

export const dlcOptions = [
  { value: 8, label: "8 Bytes (Standard)" },
  { value: 16, label: "16 Bytes (CAN FD)" },
  { value: 64, label: "64 Bytes (CAN FD High)" },
];

/** Legend / bit-grid colours, one per signal slot. */
export const signalColors = [
  { cell: "bg-primary-fixed text-on-primary-fixed", swatch: "bg-primary-fixed border-primary/40", dot: "bg-primary", text: "text-primary" },
  { cell: "bg-secondary-container text-on-secondary-fixed", swatch: "bg-secondary-container border-secondary/40", dot: "bg-secondary", text: "text-secondary" },
  { cell: "bg-tertiary-fixed text-on-tertiary-fixed", swatch: "bg-tertiary-fixed border-tertiary/40", dot: "bg-tertiary", text: "text-tertiary" },
  { cell: "bg-error-container text-on-error-container", swatch: "bg-error-container border-error/40", dot: "bg-error", text: "text-error" },
];
