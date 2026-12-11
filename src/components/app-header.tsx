import { Gift } from "lucide-react";
import { farmer } from "@/lib/farm-data";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b-[3px] border-foreground bg-card px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="pixel-border-sm flex h-9 w-9 items-center justify-center bg-accent">
          <Gift className="h-5 w-5 text-accent-foreground" strokeWidth={2.5} />
        </span>
        <div className="leading-tight">
          <p className="text-lg font-bold">기프트</p>
          <p className="text-[10px] font-bold tracking-[0.18em] text-muted-foreground">
            REMOTE SMART FARM
          </p>
        </div>
      </div>
      <span className="pixel-border-sm bg-secondary px-2 py-1 text-xs font-bold">
        🌱 Lv.{farmer.level}
      </span>
    </header>
  );
}
