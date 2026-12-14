export type SensorReading = {
  time: string;
  outdoorTemp: number | null;
  indoorTemp: number | null;
  humidity: number | null;
  lux: number | null;
};

export const SENSOR_SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1QNJha_voZKbFSZYdq3_Enaov8SBSpk8PKO2feWxASqg/export?format=csv";

function num(v: string | undefined): number | null {
  if (v === undefined) return null;
  const n = Number(v.trim());
  return v.trim() === "" || Number.isNaN(n) ? null : n;
}

function findCol(headers: string[], keys: string[]): number {
  return headers.findIndex((h) => keys.some((k) => h.includes(k)));
}

/** Parses the sheet CSV by header names; returns rows oldest → newest. */
export function parseSensorCsv(csv: string): SensorReading[] {
  const lines = csv.split(/\r?\n/).filter((l) => l.trim() !== "");
  const headerLine = lines[0];
  if (!headerLine) return [];
  const headers = headerLine.split(",").map((h) => h.trim());
  const t = findCol(headers, ["시간", "time"]);
  const out = findCol(headers, ["실외", "외부온도", "환기온도"]);
  const inn = findCol(headers, ["실내온도", "내부온도"]);
  const hum = findCol(headers, ["습도"]);
  const lux = findCol(headers, ["조도", "lux"]);
  const rows: SensorReading[] = [];
  for (const line of lines.slice(1)) {
    const c = line.split(",");
    rows.push({
      time: t >= 0 ? (c[t] ?? "").trim() : "",
      outdoorTemp: out >= 0 ? num(c[out]) : null,
      indoorTemp: inn >= 0 ? num(c[inn]) : null,
      humidity: hum >= 0 ? num(c[hum]) : null,
      lux: lux >= 0 ? num(c[lux]) : null,
    });
  }
  return rows.filter((r) => r.indoorTemp !== null || r.outdoorTemp !== null);
}
