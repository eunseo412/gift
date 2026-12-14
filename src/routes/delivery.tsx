import { PixelIcon } from "@/components/farm/PixelIcon";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Panel, SectionTitle } from "@/components/farm/pixel";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/delivery")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 수확 · 배송" },
      { name: "description", content: "갓 수확한 내 작물을 집으로 받아보세요." },
      { property: "og:title", content: "기프트(Gift) | 수확 · 배송" },
      { property: "og:description", content: "갓 수확한 내 작물을 집으로 받아보세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Delivery,
});

const REGIONS = [
  { name: "서울·수도권", base: 3000 },
  { name: "그 외 지방", base: 4000 },
  { name: "제주·도서산간", base: 7000 },
];
const WEIGHTS = [3, 5, 8];

function Delivery() {
  const [w, setW] = useState(8);
  const [r, setR] = useState(0);
  const [sub, setSub] = useState(true);
  const region = REGIONS[r] ?? REGIONS[0]!;
  const weightFee = w * 500;
  const subtotal = region.base + weightFee;
  const discount = sub ? Math.round(subtotal * 0.2) : 0;
  return (
    <div className="space-y-5 px-4 pt-5">
      <div>
        <h1 className="text-2xl font-bold"><PixelIcon name="truck" size={28} className="mr-2 align-[-4px]" />수확 · 배송</h1>
        <p className="text-sm font-bold text-muted-foreground">갓 수확한 내 작물이 집으로</p>
      </div>
      <Panel className="bg-accent">
        <p className="flex items-center gap-2 text-lg font-bold"><PixelIcon name="tomato" size={24} /> 토마토</p>
        <p className="text-sm font-bold">예상 수확량 약 8kg</p>
      </Panel>
      <div>
        <SectionTitle><PixelIcon name="box" /> 배송 신청</SectionTitle>
        <Panel className="space-y-4">
          <div>
            <p className="mb-1 text-sm font-bold">수확물 무게</p>
            <div className="grid grid-cols-3 gap-2">
              {WEIGHTS.map((x) => (
                <button key={x} type="button" onClick={() => setW(x)} className={cn("pixel-border-sm py-2 font-bold", w === x ? "bg-secondary" : "bg-background")}>{x}kg</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm font-bold">배송 지역</p>
            <div className="grid grid-cols-3 gap-2">
              {REGIONS.map((x, i) => (
                <button key={x.name} type="button" onClick={() => setR(i)} className={cn("pixel-border-sm py-2 text-xs font-bold", r === i ? "bg-secondary" : "bg-background")}>{x.name}</button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={sub} onChange={(e) => setSub(e.target.checked)} className="h-4 w-4" />
            <PixelIcon name="repeat" size={16} className="mr-1 align-[-3px]" />정기배송 신청 (수확 때마다 자동 배송) <span className="bg-tomato px-1 text-primary-foreground">20% 할인</span>
          </label>
          <div className="space-y-1 border-t-2 border-dashed border-muted pt-2 text-sm font-bold">
            <div className="flex justify-between"><span>기본료 ({region.name})</span><span>{region.base.toLocaleString()}원</span></div>
            <div className="flex justify-between"><span>중량료 ({w}kg)</span><span>{weightFee.toLocaleString()}원</span></div>
            {sub && <div className="flex justify-between text-tomato"><span>정기배송 할인 (20%)</span><span>-{discount.toLocaleString()}원</span></div>}
            <div className="flex justify-between text-lg"><span>최종 배송비</span><span className="text-primary">{(subtotal - discount).toLocaleString()}원</span></div>
          </div>
          <button type="button" onClick={() => toast.success("배송 신청이 접수됐어요!")} className="pixel-border-sm pixel-press w-full bg-primary py-3 font-bold text-primary-foreground"><PixelIcon name="truck" size={18} className="mr-1 align-[-3px]" />배송 신청하기</button>
        </Panel>
      </div>
    </div>
  );
}
