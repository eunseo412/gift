import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, TrendingUp, Package } from "lucide-react";

import { PixelBadge, PixelButton, PixelCard, SectionTitle } from "@/components/pixel";
import { crops, difficultyStars, formatKrw } from "@/lib/farm-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/market")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 작물 마켓 — 구독 작물 선택" },
      {
        name: "description",
        content:
          "토마토, 딸기, 오이, 멜론까지. 재배 기간·난이도·예상 수확량을 비교하고 내 농장 구독을 시작하세요.",
      },
      { property: "og:title", content: "기프트(Gift) | 작물 마켓" },
      {
        property: "og:description",
        content: "재배 기간·난이도·예상 수확량을 비교하고 내 농장 구독을 시작하세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CropMarket,
});

function CropMarket() {
  const [selectedId, setSelectedId] = useState("tomato");
  const [pyeong, setPyeong] = useState<1 | 2>(1);

  const selected = crops.find((c) => c.id === selectedId)!;
  const monthlyPrice =
    pyeong === 1 ? selected.monthlyPrice : Math.round((selected.monthlyPrice * 1.7) / 1000) * 1000;

  const handleSubscribe = () => {
    toast.success(`${selected.name} ${pyeong}평 구독 신청 완료!`, {
      description: "영농 전문가가 곧 파종을 시작해요 🌱",
    });
  };

  return (
    <div className="space-y-5 px-4 pt-5">
      <div>
        <h1 className="text-2xl font-bold">🧺 작물 마켓</h1>
        <p className="mt-1 text-sm font-bold text-muted-foreground">
          기르고 싶은 작물을 골라보세요
        </p>
      </div>

      {/* 작물 카드 그리드 */}
      <div className="grid grid-cols-2 gap-4">
        {crops.map((crop) => {
          const active = crop.id === selectedId;
          return (
            <button
              key={crop.id}
              type="button"
              onClick={() => setSelectedId(crop.id)}
              className={cn(
                "pixel-border-sm pixel-press cursor-pointer p-3 text-left",
                active ? "bg-secondary ring-4 ring-primary" : "bg-card",
              )}
            >
              <div className="flex h-24 items-center justify-center">
                <img
                  src={crop.image}
                  alt={`${crop.name} 픽셀 아이콘`}
                  width={512}
                  height={512}
                  loading="lazy"
                  className="max-h-24 w-auto object-contain"
                />
              </div>
              <p className="mt-2 text-base font-bold">{crop.name}</p>
              <p className="text-[11px] font-bold text-tomato">{difficultyStars(crop.difficulty)}</p>
              <div className="mt-2 space-y-1 text-[11px] font-bold text-muted-foreground">
                <p className="flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" /> {crop.periodDays}일
                </p>
                <p className="flex items-center gap-1">
                  <Package className="h-3 w-3" /> {crop.expectedYield}
                </p>
              </div>
              <p className="mt-2 border-t-2 border-dashed border-muted pt-2 text-sm font-bold">
                월 {formatKrw(crop.monthlyPrice)}~
              </p>
            </button>
          );
        })}
      </div>

      {/* 선택 작물 상세 + 구독 플랜 */}
      <div>
        <SectionTitle className="mb-2">📋 구독 플랜</SectionTitle>
        <PixelCard>
          <div className="flex items-center gap-3">
            <img
              src={selected.image}
              alt={selected.name}
              width={512}
              height={512}
              loading="lazy"
              className="pixel-border-sm h-16 w-16 bg-secondary object-contain p-1"
            />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-lg font-bold">{selected.name}</p>
                <PixelBadge className="bg-leaf text-primary-foreground">{selected.tagline}</PixelBadge>
              </div>
              <p className="text-xs font-bold text-muted-foreground">
                재배 {selected.periodDays}일 · 예상 수확 {selected.expectedYield}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm font-bold leading-relaxed text-muted-foreground">
            {selected.description}
          </p>

          {/* 면적 선택 */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {([1, 2] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPyeong(p)}
                className={cn(
                  "pixel-border-sm pixel-press cursor-pointer p-3 text-left",
                  pyeong === p ? "bg-accent" : "bg-background",
                )}
              >
                <p className="text-sm font-bold">{p}평 ({p === 1 ? "3.3" : "6.6"}㎡)</p>
                <p className="mt-1 text-xs font-bold text-muted-foreground">
                  {p === 1 ? "1~2인 가구 추천" : "가족·선물용 추천"}
                </p>
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-muted pt-3">
            <p className="text-sm font-bold text-muted-foreground">월 구독료</p>
            <p className="text-xl font-bold text-primary">{formatKrw(monthlyPrice)}</p>
          </div>

          <PixelButton className="mt-4 w-full py-3 text-base" onClick={handleSubscribe}>
            🌱 구독 신청하기
          </PixelButton>
        </PixelCard>
      </div>

      {/* 구독 포함 사항 */}
      <PixelCard className="bg-secondary">
        <p className="text-sm font-bold">🎁 모든 구독에 포함돼요</p>
        <ul className="mt-2 space-y-1.5 text-sm font-bold text-muted-foreground">
          <li className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 shrink-0" /> IoT 자동관리 + AI 재배 추천
          </li>
          <li className="flex items-center gap-2">📷 24시간 실시간 CCTV</li>
          <li className="flex items-center gap-2">🚚 수확물 무료배송 (월 1회)</li>
          <li className="flex items-center gap-2">🏅 수확량 기반 리워드 포인트</li>
        </ul>
      </PixelCard>
    </div>
  );
}
