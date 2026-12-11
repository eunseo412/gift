import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { PixelBadge, PixelCard, PixelProgress, SectionTitle } from "@/components/pixel";
import { diaryEntries, farmer, stages } from "@/lib/farm-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/timeline")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 성장 타임라인 — 파종부터 수확까지" },
      {
        name: "description",
        content: "파종, 발아, 생장, 개화, 수확까지. 내 토마토의 성장 여정과 다이어리를 확인하세요.",
      },
      { property: "og:title", content: "기프트(Gift) | 성장 타임라인" },
      {
        property: "og:description",
        content: "파종부터 수확까지, 내 작물의 성장 여정을 단계별로 확인하세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GrowthTimeline,
});

function GrowthTimeline() {
  const progress = Math.round((farmer.growDay / farmer.harvestTotalDays) * 100);
  const currentIndex = stages.reduce(
    (acc, stage, i) => (stage.day <= farmer.growDay ? i : acc),
    0,
  );

  return (
    <div className="space-y-5 px-4 pt-5">
      <div>
        <h1 className="text-2xl font-bold">🌱 성장 타임라인</h1>
        <p className="mt-1 text-sm font-bold text-muted-foreground">
          {farmer.crop} · 파종부터 수확까지
        </p>
      </div>

      {/* 전체 진행률 */}
      <PixelCard>
        <div className="flex items-end justify-between">
          <p className="text-sm font-bold text-muted-foreground">전체 진행률</p>
          <p className="text-2xl font-bold text-primary">{progress}%</p>
        </div>
        <PixelProgress
          value={farmer.growDay}
          max={farmer.harvestTotalDays}
          className="mt-3 h-5"
          barClassName="bg-leaf"
        />
        <div className="mt-2 flex justify-between text-xs font-bold text-muted-foreground">
          <span>파종 D+0</span>
          <span>오늘 D+{farmer.growDay}</span>
          <span>수확 D+{farmer.harvestTotalDays}</span>
        </div>
      </PixelCard>

      {/* 단계별 타임라인 */}
      <div>
        <SectionTitle className="mb-2">🪜 성장 단계</SectionTitle>
        <PixelCard>
          <ol className="space-y-0">
            {stages.map((stage, i) => {
              const done = i < currentIndex;
              const current = i === currentIndex;
              return (
                <li key={stage.id} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < stages.length - 1 && (
                    <span
                      className={cn(
                        "absolute left-[15px] top-8 h-[calc(100%-2rem)] w-1",
                        done ? "bg-leaf" : "bg-muted",
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "pixel-border-sm z-10 flex h-8 w-8 shrink-0 items-center justify-center",
                      done && "bg-leaf text-primary-foreground",
                      current && "bg-accent",
                      !done && !current && "bg-muted text-muted-foreground",
                    )}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : stage.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{stage.label}</p>
                      <span className="text-xs font-bold text-muted-foreground">
                        {stage.date} · D+{stage.day}
                      </span>
                      {current && <PixelBadge>진행 중</PixelBadge>}
                    </div>
                    <p className="mt-0.5 text-xs font-bold text-muted-foreground">
                      {stage.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </PixelCard>
      </div>

      {/* 성장 다이어리 */}
      <div>
        <SectionTitle className="mb-2">📔 성장 다이어리</SectionTitle>
        <div className="space-y-3">
          {diaryEntries.map((entry) => (
            <PixelCard key={entry.date} className="flex items-start gap-3 py-3">
              <span className="pixel-border-sm flex h-10 w-10 shrink-0 items-center justify-center bg-secondary text-lg">
                {entry.emoji}
              </span>
              <div>
                <p className="text-xs font-bold text-muted-foreground">2026.{entry.date}</p>
                <p className="mt-0.5 text-sm font-bold leading-relaxed">{entry.text}</p>
              </div>
            </PixelCard>
          ))}
        </div>
      </div>
    </div>
  );
}
