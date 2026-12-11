import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Droplets, Thermometer, FlaskConical, Palette } from "lucide-react";

import {
  PixelBadge,
  PixelButton,
  PixelCard,
  PixelProgress,
  SectionTitle,
} from "@/components/pixel";
import { farmer } from "@/lib/farm-data";
import farmCam from "@/assets/farm-cam.jpg";
import avatarFarmer from "@/assets/avatar-farmer.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 내 농장 — 실시간 원격 재배 대시보드" },
      {
        name: "description",
        content:
          "실시간 CCTV, IoT 센서 모니터링, 원격 물주기·온도조절·비료주기까지. 내 농장의 모든 것을 한눈에.",
      },
      { property: "og:title", content: "기프트(Gift) | 내 농장" },
      {
        property: "og:description",
        content: "실시간 CCTV와 IoT 센서로 내 작물을 원격으로 직접 길러보세요.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FarmDashboard,
});

interface Sticker {
  emoji: string;
  x: number;
  y: number;
}

const stickerPool = ["💧", "🌱", "🐞", "🍃", "🦋", "☀️", "🐛", "🌸"];

const initialStickers: Sticker[] = [
  { emoji: "💧", x: 6, y: 68 },
  { emoji: "🐞", x: 78, y: 12 },
  { emoji: "🌱", x: 85, y: 72 },
];

function FarmDashboard() {
  const [sensors, setSensors] = useState({ temp: 24, humidity: 65, co2: 800, lux: 12000 });
  const [log, setLog] = useState<string[]>([
    "14:20 AI 추천: 오후에 물 500ml 공급 예정",
    "13:05 습도 자동 보정 완료",
  ]);
  const [stickers, setStickers] = useState<Sticker[]>(initialStickers);

  const now = () =>
    new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });

  const pushLog = (text: string) => setLog((prev) => [`${now()} ${text}`, ...prev].slice(0, 5));

  const handleWater = () => {
    setSensors((s) => ({ ...s, humidity: Math.min(95, s.humidity + 8) }));
    pushLog("토마토밭에 물 500ml 공급 💧");
    toast.success("물주기 완료! 토마토가 시원해해요", { description: "+10P 획득" });
  };

  const handleTemp = () => {
    setSensors((s) => {
      const next = s.temp === 24 ? 21 : s.temp === 21 ? 26 : 24;
      pushLog(`희망 온도 ${next}°C로 조절 🌡️`);
      toast.success(`온도조절 완료! 희망 온도 ${next}°C`, { description: "+10P 획득" });
      return { ...s, temp: next };
    });
  };

  const handleFertilizer = () => {
    setSensors((s) => ({ ...s, co2: Math.min(1100, s.co2 + 80) }));
    pushLog("영양제 A액 10ml 투입 🧪");
    toast.success("비료주기 완료! 영양분을 듬뿍 줬어요", { description: "+10P 획득" });
  };

  const addSticker = () => {
    setStickers((prev) => {
      if (prev.length >= 10) return prev;
      const emoji = stickerPool[Math.floor(Math.random() * stickerPool.length)] ?? "🌱";
      return [...prev, { emoji, x: 5 + Math.random() * 80, y: 8 + Math.random() * 72 }];
    });
    toast.success("스티커를 붙였어요! 🎨");
  };

  const sensorRows = [
    { icon: Thermometer, label: "온도", value: `${sensors.temp}°C`, pct: (sensors.temp / 40) * 100 },
    { icon: Droplets, label: "습도", value: `${sensors.humidity}%`, pct: sensors.humidity },
    { icon: FlaskConical, label: "CO2", value: `${sensors.co2}ppm`, pct: (sensors.co2 / 1200) * 100 },
    { icon: Palette, label: "조도", value: `${sensors.lux.toLocaleString()}lux`, pct: (sensors.lux / 15000) * 100 },
  ];

  return (
    <div className="space-y-5 px-4 pt-5">
      {/* 인사말 */}
      <div>
        <p className="text-sm font-bold text-muted-foreground">2026.08.24 (월) 맑음 ☀️</p>
        <h1 className="mt-1 text-2xl font-bold leading-snug">
          {farmer.name} 파머님,
          <br />
          오늘도 힘내세요! 💪
        </h1>
      </div>

      {/* 프로필 */}
      <PixelCard className="flex items-center gap-4">
        <img
          src={avatarFarmer}
          alt="파머 아바타"
          width={512}
          height={512}
          loading="lazy"
          className="pixel-border-sm h-16 w-16 bg-secondary object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-lg font-bold">{farmer.nickname}</p>
            <PixelBadge>Lv.{farmer.level}</PixelBadge>
          </div>
          <p className="mt-1 text-sm font-bold text-muted-foreground">
            수확까지 남은 날짜: <span className="text-tomato">D-{farmer.dday}</span>
          </p>
        </div>
      </PixelCard>

      {/* LIVE CCTV */}
      <div>
        <SectionTitle className="mb-2">📷 내 농장 라이브</SectionTitle>
        <PixelCard className="p-2">
          <div className="relative border-2 border-foreground">
            <img
              src={farmCam}
              alt="내 스마트팜 실시간 CCTV 화면 — LED 조명 아래 자라는 토마토"
              width={1280}
              height={768}
              className="block w-full"
            />
            <div className="scanlines pointer-events-none absolute inset-0" />
            <span className="absolute left-2 top-2 flex items-center gap-1.5 border-2 border-foreground bg-foreground px-2 py-0.5 text-[11px] font-bold text-background">
              <span className="animate-blink inline-block h-2 w-2 rounded-full bg-destructive" />
              LIVE · 2026.08.24 14:30
            </span>
            {stickers.map((s, i) => (
              <span
                key={i}
                className="animate-float pointer-events-none absolute text-2xl drop-shadow"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
              >
                {s.emoji}
              </span>
            ))}
          </div>
          <div className="mt-3 flex justify-end">
            <PixelButton variant="card" className="px-3 py-1.5 text-xs" onClick={addSticker}>
              🎨 스티커 꾸미기
            </PixelButton>
          </div>
        </PixelCard>
      </div>

      {/* 성장 현황 */}
      <PixelCard>
        <div className="flex items-end justify-between">
          <p className="text-sm font-bold text-muted-foreground">현재 🍅 토마토 팜</p>
          <p className="text-2xl font-bold">
            성장 <span className="text-primary">D+{farmer.growDay}</span>
          </p>
        </div>
        <PixelProgress
          value={farmer.growDay}
          max={farmer.harvestTotalDays}
          className="mt-3"
          barClassName="bg-leaf"
        />
        <p className="mt-2 text-xs font-bold text-muted-foreground">
          개화·착과 단계 · 수확(60일)까지 {farmer.harvestTotalDays - farmer.growDay}일 남음
        </p>
      </PixelCard>

      {/* 원격 제어 */}
      <div>
        <SectionTitle className="mb-2">🎮 원격 제어 패널</SectionTitle>
        <div className="grid grid-cols-3 gap-3">
          <PixelButton onClick={handleWater} className="flex flex-col items-center gap-1 py-3">
            <Droplets className="h-5 w-5" strokeWidth={2.5} />
            물주기
          </PixelButton>
          <PixelButton variant="accent" onClick={handleTemp} className="flex flex-col items-center gap-1 py-3">
            <Thermometer className="h-5 w-5" strokeWidth={2.5} />
            온도조절
          </PixelButton>
          <PixelButton variant="secondary" onClick={handleFertilizer} className="flex flex-col items-center gap-1 py-3">
            <FlaskConical className="h-5 w-5" strokeWidth={2.5} />
            비료주기
          </PixelButton>
        </div>
      </div>

      {/* IoT 센서 */}
      <div>
        <SectionTitle className="mb-2">📡 실시간 센서</SectionTitle>
        <PixelCard className="space-y-3">
          {sensorRows.map(({ icon: Icon, label, value, pct }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="pixel-border-sm flex h-8 w-8 shrink-0 items-center justify-center bg-secondary">
                <Icon className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <span className="w-10 shrink-0 text-sm font-bold">{label}</span>
              <PixelProgress value={pct} className="h-3.5 flex-1" />
              <span className="w-20 shrink-0 text-right text-sm font-bold">{value}</span>
            </div>
          ))}
        </PixelCard>
      </div>

      {/* 최근 활동 */}
      <div>
        <SectionTitle className="mb-2">🧾 최근 활동</SectionTitle>
        <PixelCard>
          <ul className="space-y-2">
            {log.map((entry, i) => (
              <li
                key={`${entry}-${i}`}
                className="border-b-2 border-dashed border-muted pb-2 text-sm font-bold last:border-0 last:pb-0"
              >
                {entry}
              </li>
            ))}
          </ul>
        </PixelCard>
      </div>
    </div>
  );
}
