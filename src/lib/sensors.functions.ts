import { createServerFn } from "@tanstack/react-start";
import { parseSensorCsv, SENSOR_SHEET_CSV_URL, type SensorReading } from "./sensors";

export const getSensors = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ latest: SensorReading | null; recent: SensorReading[]; error?: string }> => {
    try {
      const res = await fetch(SENSOR_SHEET_CSV_URL, { redirect: "follow" });
      if (!res.ok) throw new Error(`sheet ${res.status}`);
      const rows = parseSensorCsv(await res.text());
      return { latest: rows[rows.length - 1] ?? null, recent: rows.slice(-24) };
    } catch (e) {
      console.error("sensor sheet fetch failed", e);
      return { latest: null, recent: [], error: "센서 데이터를 불러오지 못했어요" };
    }
  },
);
