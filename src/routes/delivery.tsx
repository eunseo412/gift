import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";

import { PixelBadge, PixelButton, PixelCard, PixelInput, SectionTitle } from "@/components/pixel";
import {
  deliverySteps,
  farmer,
  formatKrw,
  shippingRegions,
  SUBSCRIBER_DISCOUNT,
  WEIGHT_FEE_PER_KG,
  weightOptions,
} from "@/lib/farm-data";
import { cn } from "@/lib/utils";
import tomatoImg from "@/assets/crop-tomato.png";

export const Route = createFileRoute("/delivery")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 수확·배송 — 직배송 신청과 추적" },
      {
        name: "description",
        content: "갓 수확한 작물을 집으로. 배송지 입력, 배송비 자동 계산, 실시간 배송 추적까지.",
      },
      { property: "og:title", content: "기프트(Gift) | 수확·배송" },
      {
        property: "og:description",
        content: "갓 수확한 내 작물을 집으로 배송받고 실시간으로 추적하세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Delivery,
});

function Delivery() {
  const [weight, setWeight] = useState(8);
  const [regionId, setRegionId] = useState("metro");
  const [recurring, setRecurring] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [requested, setRequested] = useState(false);

  const region = shippingRegions.find((r) => r.id === regionId)!;
  const baseFee = region.fee + weight * WEIGHT_FEE_PER_KG;
  const discount = recurring ? Math.round(baseFee * SUBSCRIBER_DISCOUNT) : 0;
  const finalFee = baseFee - discount;

  const handleSubmit = () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.error("배송지 정보를 모두 입력해주세요");
      return;
    }
    setRequested(true);
    toast.success("배송 신청 완료!", {
      description: "수확 후 바로 포장해서 보내드릴게요 📦",
    });
  };

  return (
    <div className="space-y-5 px-4 pt-5">
      <div>
        <h1 className="text-2xl font-bold">🚚 수확 · 배송</h1>
        <p className="mt-1 text-sm font-bold text-muted-foreground">
          갓 수확한 내 작물이 집으로
        </p>
      </div>

      {/* 수확 임박 배너 */}
      <PixelCard className="flex items-center gap-4 bg-accent">
        <img
          src={tomatoImg}
          alt="수확 예정 토마토"
          width={512}
          height={512}
          loading="lazy"
          className="pixel-border-sm h-16 w-16 bg-card object-contain p-1"
        />
        <div>
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold">수확 임박!</p>
            <PixelBadge className="bg-tomato text-primary-foreground">D-{farmer.dday}</PixelBadge>
          </div>
          <p className="mt-1 text-sm font-bold">
            {farmer.crop} 예상 수확량 약 8kg · 9/8 수확 예정
          </p>
        </div>
      </PixelCard>

      {/* 배송 신청 폼 */}
      <div>
        <SectionTitle className="mb-2">📦 배송 신청</SectionTitle>
        <PixelCard className="space-y-4">
          {/* 무게 */}
          <div>
            <p className="mb-2 text-sm font-bold">수확물 무게</p>
            <div className="grid grid-cols-3 gap-2">
              {weightOptions.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeight(w)}
                  className={cn(
                    "pixel-border-sm pixel-press cursor-pointer py-2 text-sm font-bold",
                    weight === w ? "bg-primary text-primary-foreground" : "bg-background",
                  )}
                >
                  {w}kg
                </button>
              ))}
            </div>
          </div>

          {/* 지역 */}
          <div>
            <p className="mb-2 text-sm font-bold">배송 지역</p>
            <div className="grid grid-cols-3 gap-2">
              {shippingRegions.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegionId(r.id)}
                  className={cn(
                    "pixel-border-sm pixel-press cursor-pointer px-1 py-2 text-xs font-bold",
                    regionId === r.id ? "bg-primary text-primary-foreground" : "bg-background",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* 정기배송 */}
          <button
            type="button"
            onClick={() => setRecurring((v) => !v)}
            className={cn(
              "pixel-border-sm pixel-press flex w-full cursor-pointer items-center justify-between p-3 text-left",
              recurring ? "bg-leaf text-primary-foreground" : "bg-background",
            )}
          >
            <span className="text-sm font-bold">🔁 정기배송 신청 (수확 때마다 자동 배송)</span>
            <span className="text-sm font-bold">20% 할인</span>
          </button>

          {/* 배송비 계산 */}
          <div className="border-2 border-dashed border-muted p-3 text-sm font-bold">
            <div className="flex justify-between">
              <span className="text-muted-foreground">기본료 ({region.label})</span>
              <span>{formatKrw(region.fee)}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-muted-foreground">중량료 ({weight}kg)</span>
              <span>{formatKrw(weight * WEIGHT_FEE_PER_KG)}</span>
            </div>
            {recurring && (
              <div className="mt-1 flex justify-between text-leaf">
                <span>정기배송 할인 (20%)</span>
                <span>-{formatKrw(discount)}</span>
              </div>
            )}
            <div className="mt-2 flex justify-between border-t-2 border-dashed border-muted pt-2 text-base">
              <span>최종 배송비</span>
              <span className="text-tomato">{formatKrw(finalFee)}</span>
            </div>
          </div>

          {/* 배송지 */}
          <div className="space-y-2">
            <PixelInput placeholder="받는 분 성함" value={name} onChange={(e) => setName(e.target.value)} />
            <PixelInput placeholder="연락처 (010-0000-0000)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <PixelInput placeholder="배송받을 주소" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>

          <PixelButton className="w-full py-3 text-base" onClick={handleSubmit}>
            🚚 배송 신청하기
          </PixelButton>
        </PixelCard>
      </div>

      {/* 배송 추적 */}
      {requested && (
        <div>
          <SectionTitle className="mb-2">📍 배송 추적</SectionTitle>
          <PixelCard>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-muted-foreground">예상 도착일</p>
              <p className="font-bold">9월 10일 (목)</p>
            </div>
            <ol className="mt-4 space-y-0">
              {deliverySteps.map((step, i) => {
                const currentStep = 0; // 수확 전 — 아직 '수확 완료' 단계 진행 중
                const done = i < currentStep;
                const current = i === currentStep;
                return (
                  <li key={step.id} className="relative flex gap-3 pb-4 last:pb-0">
                    {i < deliverySteps.length - 1 && (
                      <span
                        className={cn(
                          "absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-1",
                          done ? "bg-leaf" : "bg-muted",
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "pixel-border-sm z-10 flex h-7 w-7 shrink-0 items-center justify-center text-sm",
                        done && "bg-leaf text-primary-foreground",
                        current && "bg-accent",
                        !done && !current && "bg-muted text-muted-foreground",
                      )}
                    >
                      {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : step.emoji}
                    </span>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold">{step.label}</p>
                      {current && <PixelBadge>현재 단계</PixelBadge>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </PixelCard>
        </div>
      )}
    </div>
  );
}
