/** A cell starting with one of these would run as a formula in Excel. Plain negative numbers are safe. */
const cell = (value: string | number) => {
  if (typeof value === "number") return String(value);
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n']/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export const toCsv = (rows: (string | number)[][]) => rows.map((row) => row.map(cell).join(",")).join("\r\n");

export function downloadCsv(name: string, rows: (string | number)[][]) {
  // The mark at the start makes Excel read "°C" correctly.
  const url = URL.createObjectURL(new Blob(["\uFEFF", toCsv(rows)], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name.replace(/[^\w-]+/g, "_")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
