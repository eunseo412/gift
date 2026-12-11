import tomatoImg from "@/assets/crop-tomato.png";
import strawberryImg from "@/assets/crop-strawberry.png";
import cucumberImg from "@/assets/crop-cucumber.png";
import melonImg from "@/assets/crop-melon.png";

export const farmer = {
  name: "김새싹",
  nickname: "김새싹_파머",
  level: 7,
  levelTitle: "새싹 파머",
  points: 2450,
  nextLevelPoints: 3000,
  crop: "토마토",
  growDay: 45,
  harvestTotalDays: 60,
  dday: 15,
};

export interface Crop {
  id: string;
  name: string;
  image: string;
  periodDays: number;
  difficulty: number; // 1~5
  expectedYield: string;
  monthlyPrice: number; // 1평 기준 월 구독가
  tagline: string;
  description: string;
}

export const crops: Crop[] = [
  {
    id: "tomato",
    name: "방울토마토",
    image: tomatoImg,
    periodDays: 90,
    difficulty: 2,
    expectedYield: "8~10kg",
    monthlyPrice: 29000,
    tagline: "초보 파머 추천!",
    description:
      "수확의 재미가 쏠쏠한 국민 작물. LED 조명 아래서 빨갛게 익어가는 모습을 매일 감상할 수 있어요.",
  },
  {
    id: "strawberry",
    name: "설향 딸기",
    image: strawberryImg,
    periodDays: 120,
    difficulty: 4,
    expectedYield: "3~5kg",
    monthlyPrice: 39000,
    tagline: "달콤한 프리미엄",
    description:
      "고설 재배로 흙 묻힘 없이 깨끗하게. 겨울철 최고 인기 작물로 꼼꼼한 온도 관리가 필요해요.",
  },
  {
    id: "cucumber",
    name: "취청 오이",
    image: cucumberImg,
    periodDays: 60,
    difficulty: 1,
    expectedYield: "12~15개",
    monthlyPrice: 24000,
    tagline: "가장 빠른 수확",
    description:
      "두 달이면 수확! 쑥쑥 자라는 게 눈에 보여서 매일 접속하는 재미가 있는 성장 스피드왕.",
  },
  {
    id: "melon",
    name: "머스크 멜론",
    image: melonImg,
    periodDays: 100,
    difficulty: 5,
    expectedYield: "2~3통",
    monthlyPrice: 45000,
    tagline: "고수 파머의 도전",
    description:
      "한 그루에 한 통, 정성으로 키우는 명품 멜론. 당도 관리에 따라 최고급 디저트가 됩니다.",
  },
];

export interface GrowthStage {
  id: string;
  label: string;
  day: number;
  date: string;
  emoji: string;
  description: string;
}

export const stages: GrowthStage[] = [
  { id: "seed", label: "파종", day: 0, date: "7/10", emoji: "🫘", description: "코코넛 배지에 씨앗을 심었어요" },
  { id: "sprout", label: "발아", day: 7, date: "7/17", emoji: "🌱", description: "본잎 2장, 건강하게 발아 완료" },
  { id: "grow", label: "생장", day: 20, date: "7/30", emoji: "🌿", description: "곁순 따기 & 유인줄 설치 완료" },
  { id: "flower", label: "개화·착과", day: 35, date: "8/14", emoji: "🌸", description: "2단 화방 개화, 열매 맺히는 중" },
  { id: "harvest", label: "수확", day: 60, date: "9/8", emoji: "🍅", description: "빨갛게 익으면 수확 후 집으로 배송" },
];

export const diaryEntries = [
  { date: "8/20", emoji: "🌸", text: "2단 화방에 꽃이 활짝! AI 추천으로 인공수분을 진행했어요." },
  { date: "8/10", emoji: "🍅", text: "드디어 첫 열매가 맺혔어요. 손톱만 한 게 너무 귀여워요!" },
  { date: "7/30", emoji: "🌿", text: "곁순 따기와 유인줄 설치 완료. 키가 벌써 40cm예요." },
  { date: "7/17", emoji: "🌱", text: "발아 성공! 본잎 2장이 쏙 올라왔어요." },
];

export interface Badge {
  id: string;
  emoji: string;
  label: string;
  description: string;
  earned: boolean;
}

export const badges: Badge[] = [
  { id: "seed", emoji: "🫘", label: "첫 파종", description: "첫 작물 구독 시작", earned: true },
  { id: "water10", emoji: "💧", label: "물주기 10회", description: "직접 물주기 10회 달성", earned: true },
  { id: "flower", emoji: "🌸", label: "첫 개화", description: "작물의 첫 꽃 확인", earned: true },
  { id: "streak", emoji: "📅", label: "7일 연속 출석", description: "매일 농장 방문하기", earned: true },
  { id: "harvest", emoji: "🍅", label: "첫 수확", description: "첫 수확물 배송 완료", earned: false },
  { id: "ten10", emoji: "🏆", label: "수확 10kg", description: "누적 수확량 10kg", earned: false },
  { id: "family", emoji: "👨‍👩‍👧", label: "가족 초대", description: "가족 구성원 초대하기", earned: false },
  { id: "gift", emoji: "🎁", label: "친구 추천", description: "친구에게 기프트 추천", earned: false },
];

export const pointHistory = [
  { date: "8/24", label: "직접 물주기", points: 10 },
  { date: "8/23", label: "성장 다이어리 작성", points: 50 },
  { date: "8/20", label: "개화 단계 달성", points: 100 },
  { date: "8/15", label: "7일 연속 출석", points: 70 },
  { date: "8/10", label: "첫 착과 관찰", points: 100 },
];

export interface ShippingRegion {
  id: string;
  label: string;
  fee: number;
}

export const shippingRegions: ShippingRegion[] = [
  { id: "metro", label: "서울·수도권", fee: 3000 },
  { id: "local", label: "그 외 지방", fee: 4000 },
  { id: "jeju", label: "제주·도서산간", fee: 6500 },
];

export const weightOptions = [3, 5, 8]; // kg

export const WEIGHT_FEE_PER_KG = 500;
export const SUBSCRIBER_DISCOUNT = 0.2; // 정기배송 20% 할인

export const deliverySteps = [
  { id: "harvested", label: "수확 완료", emoji: "🍅" },
  { id: "packing", label: "포장 중", emoji: "📦" },
  { id: "shipped", label: "발송", emoji: "🚚" },
  { id: "transit", label: "배송 중", emoji: "🛣️" },
  { id: "done", label: "배송 완료", emoji: "🏠" },
];

export function formatKrw(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

export function difficultyStars(level: number): string {
  return "★".repeat(level) + "☆".repeat(5 - level);
}
