import { PixelIcon } from "./PixelIcon";
import { useSensors } from "@/lib/farm-data";
import { Bar, Panel } from "./pixel";

export function SensorPanel() {
  const { data, isLoading } = useSensors();
  const r = data?.latest;
  const rows = [
    { icon: "tree" as const, label: "실외온도", v: r?.outdoorTemp, unit: "°C", pct: ((r?.outdoorTemp ?? 0) / 40) * 100 },
    { icon: "thermo" as const, label: "실내온도", v: r?.indoorTemp, unit: "°C", pct: ((r?.indoorTemp ?? 0) / 40) * 100 },
    { icon: "drop" as const, label: "습도", v: r?.humidity, unit: "%", pct: r?.humidity ?? 0 },
    { icon: "sun" as const, label: "조도", v: r?.lux, unit: "lux", pct: ((r?.lux ?? 0) / 15000) * 100 },
  ];
  return (
    <Panel className="space-y-3">
      {rows.map(({ icon, label, v, unit, pct }) => (
        <div key={label} className="grid grid-cols-[auto_4.5rem_minmax(0,1fr)_5.5rem] items-center gap-3">
          <span className="pixel-border-sm flex h-8 w-8 items-center justify-center bg-secondary">
            <PixelIcon name={icon} size={20} />
          </span>
          <span className="text-sm font-bold">{label}</span>
          <Bar value={v == null ? 0 : pct} />
          <span className="text-right text-sm font-bold">
            {isLoading ? "…" : v == null ? "—" : `${v.toLocaleString()}${unit}`}
          </span>
        </div>
      ))}
      <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
        <span className="animate-blink inline-block h-2 w-2 rounded-full bg-destructive" />
        {data?.error ?? (r ? `측정 ${r.time} · 30초마다 갱신` : "불러오는 중")}
        {r && r.lux == null ? " · 조도 값 없음" : ""}
      </p>
    </Panel>
  );
}
