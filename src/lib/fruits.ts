import type { IconName } from "@/components/farm/PixelIcon";

/**
 * Sample Jeonnam fruit catalogue for the 남도 과일 market.
 * These are placeholder listings (regional specialties with made-up sizes and prices), not real
 * Namdo Jangteo products: their product info and photos need the seller's consent before reuse.
 * Swap this array for a partner feed once one is agreed.
 */
export type FruitOption = { label: string; price: number };
export type Fruit = {
  id: string;
  name: string;
  region: string;
  icon: IconName;
  desc: string;
  options: FruitOption[];
  inSeason: boolean;
  soldOut?: string; // reason shown instead of the buy button
};

export const FRUITS: Fruit[] = [
  {
    id: "pear",
    name: "나주 배",
    region: "전남 나주",
    icon: "pear",
    desc: "아삭하고 시원한 과즙이 가득한 신고배. 큼직해서 선물용으로도 좋아요.",
    options: [
      { label: "5kg (9~11과)", price: 32000 },
      { label: "7.5kg (12~14과)", price: 45000 },
    ],
    inSeason: true,
  },
  {
    id: "persimmon",
    name: "순천 단감",
    region: "전남 순천",
    icon: "persimmon",
    desc: "단단하고 달콤한 부유 단감. 깎아서 바로 먹기 좋아요.",
    options: [
      { label: "5kg (20~25과)", price: 23000 },
      { label: "10kg (40~50과)", price: 41000 },
    ],
    inSeason: true,
  },
  {
    id: "yuzu",
    name: "고흥 유자",
    region: "전남 고흥",
    icon: "yuzu",
    desc: "향이 진한 겨울 유자. 유자청이나 유자차를 담그기 딱 좋아요.",
    options: [
      { label: "2kg", price: 18000 },
      { label: "5kg", price: 39000 },
    ],
    inSeason: true,
  },
  {
    id: "kiwi",
    name: "해남 참다래",
    region: "전남 해남",
    icon: "kiwi",
    desc: "새콤달콤한 국산 그린키위. 후숙해서 말랑해지면 더 달아요.",
    options: [
      { label: "2kg", price: 16000 },
      { label: "3kg", price: 22000 },
    ],
    inSeason: true,
  },
  {
    id: "strawberry",
    name: "담양 딸기",
    region: "전남 담양",
    icon: "strawberry",
    desc: "겨울에 가장 맛있는 설향 딸기. 수확 당일 포장해서 보내요.",
    options: [
      { label: "500g", price: 14000 },
      { label: "1kg", price: 26000 },
    ],
    inSeason: true,
  },
  {
    id: "apple",
    name: "장성 사과",
    region: "전남 장성",
    icon: "apple",
    desc: "일교차 큰 산자락에서 자라 단맛과 산미가 또렷한 부사 사과.",
    options: [
      { label: "3kg (10~13과)", price: 25000 },
      { label: "5kg (16~20과)", price: 38000 },
    ],
    inSeason: true,
  },
  {
    id: "melon",
    name: "곡성 멜론",
    region: "전남 곡성",
    icon: "melon",
    desc: "그물무늬가 촘촘한 머스크 멜론. 향긋하고 과즙이 풍부해요.",
    options: [
      { label: "2통", price: 29000 },
      { label: "4통", price: 54000 },
    ],
    inSeason: false,
    soldOut: "6월 출하 예정",
  },
  {
    id: "fig",
    name: "영암 무화과",
    region: "전남 영암",
    icon: "fig",
    desc: "말랑하고 진한 단맛의 무화과. 수확 기간이 짧아 금방 품절돼요.",
    options: [{ label: "1kg", price: 15000 }],
    inSeason: false,
    soldOut: "8월 출하 예정",
  },
];

export const FREE_SHIP_OVER = 30000;
export const SHIP_FEE = 3500;
export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_SHIP_OVER ? 0 : SHIP_FEE);
export const won = (n: number) => `${n.toLocaleString()}원`;
