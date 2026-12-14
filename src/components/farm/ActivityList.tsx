import { fmtTime } from "@/lib/farm-data";
import { Panel } from "./pixel";

export function ActivityList({ items }: { items: { id: string; label: string; created_at: string }[] | undefined }) {
  return (
    <Panel>
      {!items || items.length === 0 ? (
        <p className="text-sm font-bold text-muted-foreground">아직 활동이 없어요. 내 농장에서 물을 줘보세요!</p>
      ) : (
        <ul className="space-y-2">
          {items.slice(0, 8).map((a) => (
            <li key={a.id} className="border-b-2 border-dashed border-muted pb-2 text-sm font-bold last:border-0 last:pb-0">
              <span className="text-muted-foreground">{fmtTime(a.created_at)}</span> {a.label}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
