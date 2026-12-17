import { useWormCount } from "@/lib/farm-data";
import { PixelIcon } from "./PixelIcon";

/** Shows how many worms a farm has received, as its popularity. */
export function WormCount({ userId, compact, label = "내 지렁이" }: { userId: string; compact?: boolean; label?: string }) {
  const { data } = useWormCount(userId);
  const n = data ?? 0;
  if (compact) {
    return (
      <p className="mt-1 text-sm font-bold text-muted-foreground">
        <PixelIcon name="worm" size={14} className="mr-1 align-[-2px]" />
        {label} {n}마리
      </p>
    );
  }
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="flex items-center gap-2 text-sm font-bold">
        <PixelIcon name="worm" size={24} /> {label}
      </p>
      <p className="text-xl font-bold">{n}마리</p>
    </div>
  );
}
