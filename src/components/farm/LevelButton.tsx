import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { sessionQuery, useActivities, useDiary, useWormCount } from "@/lib/farm-data";
import { computeLevel, XP_PER_LEVEL } from "@/lib/level";
import { cn } from "@/lib/utils";
import { PixelIcon } from "./PixelIcon";
import { Bar } from "./pixel";

/** Level badge for the signed-in farmer; tapping it opens the level progress window. Renders nothing when signed out. */
export function LevelButton({ className, icon }: { className?: string; icon?: boolean }) {
  const { data: session } = useQuery(sessionQuery);
  const hydrated = useHydrated();
  const userId = hydrated ? session?.id : undefined;
  const { data: acts } = useActivities(userId);
  const { data: diary } = useDiary(userId);
  const { data: worms } = useWormCount(userId);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!userId) return null;
  const lv = computeLevel({ actions: acts?.length ?? 0, diary: diary?.length ?? 0, worms: worms ?? 0 });

  return (
    <>
      <button type="button" aria-label={`내 레벨 ${lv.level} 보기`} onClick={() => setOpen(true)} className={cn("pixel-press font-bold", className)}>
        {icon && <PixelIcon name="sprout" size={14} className="mr-1 align-[-2px]" />}
        Lv.{lv.level}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/60 p-4" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="level-title"
            className="pixel-border w-full max-w-[380px] space-y-4 bg-card p-4 text-left text-card-foreground"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="level-title" className="text-lg font-bold">내 레벨</h2>
              <span className="pixel-border-sm bg-accent px-2 py-0.5 text-lg font-bold">Lv.{lv.level}</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm font-bold">
                <span>경험치</span>
                <span className="text-muted-foreground">{lv.current} / {XP_PER_LEVEL}</span>
              </div>
              <Bar value={(lv.current / XP_PER_LEVEL) * 100} />
              <p className="text-xs font-bold text-muted-foreground">다음 레벨까지 {lv.toNext} 남았어요.</p>
            </div>
            <ul className="space-y-2 border-t-2 border-dashed border-muted pt-3">
              {lv.parts.map((p) => (
                <li key={p.label} className="flex items-center justify-between gap-2 text-sm font-bold">
                  <span className="flex items-center gap-2"><PixelIcon name={p.icon} size={18} />{p.label} {p.count}회</span>
                  <span className="text-muted-foreground">+{p.xp}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs font-bold text-muted-foreground">
              농장을 돌보면 10, 일기를 쓰면 20, 지렁이를 받으면 5씩 경험치가 쌓여요.
            </p>
            <div className="flex justify-end">
              <button type="button" onClick={() => setOpen(false)} className="pixel-border-sm pixel-press bg-secondary px-3 py-1.5 text-xs font-bold">
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
