import { createFileRoute } from "@tanstack/react-router";

import { PixelCard, PixelProgress, SectionTitle } from "@/components/pixel";
import { badges, farmer, formatKrw, pointHistory } from "@/lib/farm-data";
import { cn } from "@/lib/utils";
import trophy from "@/assets/trophy.png";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 리워드 — 레벨과 포인트" },
      {
        name: "description",
        content: "수확량 기반 리워드 포인트와 레벨업. 파머 레벨, 포인트 내역, 배지 컬렉션을 확인하세요.",
      },
      { property: "og:title", content: "기프트(Gift) | 리워드" },
      {
        property: "og:description",
        content: "수확할수록 쌓이는 포인트와 레벨! 파머 배지 컬렉션을 모아보세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Rewards,
});

function Rewards() {
  const remaining = farmer.nextLevelPoints - farmer.points;

  return (
    <div className="space-y-5 px-4 pt-5">
      <div>
        <h1 className="text-2xl font-bold">🏅 리워드</h1>
        <p className="mt-1 text-sm font-bold text-muted-foreground">
          수확할수록 쌓이는 파머 레벨
        </p>
      </div>

      {/* 레벨 카드 */}
      <PixelCard className="bg-accent">
        <div className="flex items-center gap-4">
          <img
            src={trophy}
            alt="파머 레벨 트로피"
            width={512}
            height={512}
            loading="lazy"
            className="pixel-border-sm h-20 w-20 bg-card object-contain p-1"
          />
          <div className="flex-1">
            <p className="text-xs font-bold text-muted-foreground">현재 레벨</p>
            <p className="text-2xl font-bold">
              Lv.{farmer.level} {farmer.levelTitle}
            </p>
            <p className="text-sm font-bold">
              보유 포인트 <span className="text-tomato">{farmer.points.toLocaleString()}P</span>
            </p>
          </div>
        </div>
        <PixelProgress
          value={farmer.points}
          max={farmer.nextLevelPoints}
          className="mt-4 h-5"
          barClassName="bg-tomato"
        />
        <p className="mt-2 text-xs font-bold text-muted-foreground">
          Lv.{farmer.level + 1} &quot;텃밭 마스터&quot;까지 {remaining}P 남음
        </p>
      </PixelCard>

      {/* 포인트 사용 안내 */}
      <PixelCard className="bg-secondary">
        <p className="text-sm font-bold">💡 포인트는 이렇게 쓸 수 있어요</p>
        <ul className="mt-2 space-y-1 text-sm font-bold text-muted-foreground">
          <li>· 배송비 결제 (1P = 1원, 현재 {formatKrw(farmer.points)} 상당)</li>
          <li>· 다음 구독 월정액 할인</li>
          <li>· 프리미엄 작물 체험권 교환</li>
        </ul>
      </PixelCard>

      {/* 포인트 내역 */}
      <div>
        <SectionTitle className="mb-2">🪙 포인트 내역</SectionTitle>
        <PixelCard>
          <ul className="space-y-2">
            {pointHistory.map((item) => (
              <li
                key={`${item.date}-${item.label}`}
                className="flex items-center justify-between border-b-2 border-dashed border-muted pb-2 text-sm font-bold last:border-0 last:pb-0"
              >
                <span className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{item.date}</span>
                  {item.label}
                </span>
                <span className="text-primary">+{item.points}P</span>
              </li>
            ))}
          </ul>
        </PixelCard>
      </div>

      {/* 배지 컬렉션 */}
      <div>
        <SectionTitle className="mb-2">🎖️ 배지 컬렉션</SectionTitle>
        <div className="grid grid-cols-2 gap-4">
          {badges.map((badge) => (
            <PixelCard
              key={badge.id}
              className={cn("text-center", !badge.earned && "opacity-50")}
            >
              <span
                className={cn(
                  "pixel-border-sm mx-auto flex h-14 w-14 items-center justify-center text-2xl",
                  badge.earned ? "bg-accent" : "bg-muted grayscale",
                )}
              >
                {badge.emoji}
              </span>
              <p className="mt-2 text-sm font-bold">{badge.label}</p>
              <p className="mt-0.5 text-[11px] font-bold text-muted-foreground">
                {badge.earned ? badge.description : `🔒 ${badge.description}`}
              </p>
            </PixelCard>
          ))}
        </div>
      </div>
    </div>
  );
}
