import { PixelIcon } from "./PixelIcon";
import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import plantBg from "@/assets/plant/plant-bg.jpg";
import tomatoImg from "@/assets/plant/tomato.png";
import fruit1 from "@/assets/plant/fruit1.png";
import fruit2 from "@/assets/plant/fruit2.png";
import fruit3 from "@/assets/plant/fruit3.png";
import fruit4 from "@/assets/plant/fruit4.png";
import oldLeafImg from "@/assets/plant/oldleaf.png";
import sucker1 from "@/assets/plant/sucker1.png";
import sucker2 from "@/assets/plant/sucker2.png";
import tipImg from "@/assets/plant/tip.png";
import handImg from "@/assets/plant/hand.png";
import sunImg from "@/assets/plant/hud-sun.png";
import heartImg from "@/assets/plant/hud-heart.png";
import heartEmptyImg from "@/assets/plant/hud-heart-empty.png";
import toolShears from "@/assets/plant/tool-shears.png";
import toolCan from "@/assets/plant/tool-can.png";
import toolLeaf from "@/assets/plant/tool-leaf.png";
import toolBasket from "@/assets/plant/tool-basket.png";
import { PRUNE_KINDS, type ActivityKind } from "@/lib/badges";
import { useLogActivity } from "@/lib/farm-data";
import { cn } from "@/lib/utils";
import { SectionTitle } from "./pixel";

type Tool = "shears" | "basket";
type PruneKind = "leaf_removal" | "sucker_removal" | "topping" | "fruit_thinning";

/**
 * Removable plant parts. Each one is a cut-out of the same illustration as plant-bg.jpg,
 * so x/y/w (% of the image, top-left corner + width) put it back exactly where it grew.
 * Pruned parts stay gone until the page is reloaded (kept in REMOVED, so leaving the tab and coming back keeps them).
 * plant-bg.jpg is the plant with every part already removed (cut stem top, shaded gap behind the old leaf).
 */
type Part = { id: string; kind: ActivityKind; img: string; x: number; y: number; w: number; label: string };

const PARTS: Part[] = [
  { id: "s1", kind: "sucker_removal", img: sucker1, x: 47.79, y: 65.88, w: 11.51, label: "곁순" },
  { id: "s2", kind: "sucker_removal", img: sucker2, x: 42.73, y: 69.82, w: 10.5, label: "곁순" },
  { id: "g1", kind: "fruit_thinning", img: fruit1, x: 36.74, y: 43.72, w: 10.04, label: "작은 열매" },
  { id: "g2", kind: "fruit_thinning", img: fruit2, x: 31.86, y: 53.38, w: 9.85, label: "작은 열매" },
  { id: "g3", kind: "fruit_thinning", img: fruit3, x: 27.53, y: 60.5, w: 9.48, label: "작은 열매" },
  { id: "g4", kind: "fruit_thinning", img: fruit4, x: 16.57, y: 65.47, w: 10.77, label: "작은 열매" },
  { id: "tip", kind: "topping", img: tipImg, x: 50.83, y: 0, w: 17.59, label: "생장점" },
  { id: "l1", kind: "leaf_removal", img: oldLeafImg, x: 76.8, y: 63.67, w: 20.72, label: "누런 잎" },
  { id: "r1", kind: "harvest", img: tomatoImg, x: 53.59, y: 31.15, w: 12.43, label: "잘 익은 토마토" },
];
// Tap targets: circle centre (% of image) and radius (% of image width). Sprite boxes overlap
// (transparent corners), so taps go to these circles instead of the images.
const HIT: Record<string, { cx: number; cy: number; r: number }> = {
  tip: { cx: 59.6, cy: 3.2, r: 8 },
  s1: { cx: 53.5, cy: 67.5, r: 5 },
  s2: { cx: 47.5, cy: 71.5, r: 4.5 },
  g1: { cx: 41.8, cy: 48, r: 5.5 },
  g2: { cx: 36.8, cy: 57, r: 5.5 },
  g3: { cx: 32.3, cy: 64.6, r: 5.5 },
  g4: { cx: 22, cy: 70, r: 6 },
  l1: { cx: 87, cy: 72, r: 9.5 },
  r1: { cx: 59.8, cy: 35.8, r: 6.5 },
};
const IMG_RATIO = 1086 / 1448;

const KIND_LABEL: Record<ActivityKind, string> = {
  water: "물주기",
  fertilize: "비료주기",
  leaf_removal: "적엽",
  sucker_removal: "곁순제거",
  topping: "적심",
  fruit_thinning: "적과",
  harvest: "수확",
};

const TOOLS: { key: Tool | "water" | "fertilize"; label: string; img?: string }[] = [
  { key: "shears", label: "전정가위", img: toolShears },
  { key: "water", label: "물주기", img: toolCan },
  { key: "fertilize", label: "비료" },
  { key: "basket", label: "수확", img: toolBasket },
];

// The four jobs the shears can do; icon = the part it removes.
const PRUNE_ICON: Record<PruneKind, string> = {
  leaf_removal: toolLeaf,
  sucker_removal: sucker1,
  topping: tipImg,
  fruit_thinning: fruit1,
};
const PRUNE_OPTIONS = PRUNE_KINDS.map((k) => ({ ...k, kind: k.kind as PruneKind, img: PRUNE_ICON[k.kind as PruneKind] }));

// Removed parts live outside React so they survive leaving the page and coming back; a reload clears them.
const REMOVED = new Set<string>();
let harvestedSoFar = 0;

export type TodayCare = { water: boolean; prune: boolean; harvest: boolean };

export function PlantStage({ signedIn, today }: { signedIn: boolean; today?: TodayCare }) {
  const [tool, setTool] = useState<Tool | null>(null);
  const [prune, setPrune] = useState<PruneKind | null>(null);
  const [nudge, setNudge] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>(() => [...REMOVED]);
  const [falling, setFalling] = useState<Part[]>([]);
  const [harvested, setHarvested] = useState(harvestedSoFar);
  const [fx, setFx] = useState<{ id: number; text: string; x: number; y: number }[]>([]);
  const [weather, setWeather] = useState<{ id: number; kind: "water" | "fertilize" } | null>(null);
  const log = useLogActivity();

  const visible = PARTS.filter((p) => !done.includes(p.id));
  const want: ActivityKind | null = tool === "basket" ? "harvest" : tool === "shears" ? prune : null;
  const targets = want ? visible.filter((p) => p.kind === want) : [];
  const hint = targets[0];
  const hearts = [today?.water, today?.prune, today?.harvest];

  const say = (text: string, x: number, y: number) => {
    const id = Date.now() + Math.random();
    setFx((f) => [...f, { id, text, x, y }]);
    setTimeout(() => setFx((f) => f.filter((e) => e.id !== id)), 1100);
  };

  const act = (kind: ActivityKind, label: string, after?: () => void) => {
    log.mutate(
      { kind, label },
      {
        onSuccess: () => {
          after?.();
          toast.success(`${KIND_LABEL[kind]} 완료! ${signedIn ? "다이어리에 기록됐어요" : "로그인하면 기록이 저장돼요"}`);
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };

  const flash = (key: string) => {
    setNudge(key);
    setTimeout(() => setNudge(null), 900);
  };

  const tapPart = (p: Part) => {
    if (p.kind !== want) {
      if (p.kind === "harvest") {
        toast(`${p.label}은(는) '수확'으로 따요`);
        flash("basket");
      } else {
        toast(`${p.label}은(는) 전정가위 > '${KIND_LABEL[p.kind]}' 작업이에요`);
        flash(tool === "shears" ? p.kind : "shears");
      }
      return;
    }
    const { cx, cy } = HIT[p.id]!;
    act(p.kind, `${KIND_LABEL[p.kind]}: ${p.label}`, () => {
      REMOVED.add(p.id);
      setDone((d) => [...d, p.id]);
      setFalling((f) => [...f, p]);
      setTimeout(() => setFalling((f) => f.filter((x) => x.id !== p.id)), 1000);
      if (p.kind === "harvest") setHarvested(++harvestedSoFar);
      say(p.kind === "harvest" ? "수확!" : p.kind === "leaf_removal" ? "톡!" : "싹둑!", cx, cy - 4);
    });
  };

  const pickTool = (key: (typeof TOOLS)[number]["key"]) => {
    if (key === "water" || key === "fertilize") {
      act(key, key === "water" ? "물 500ml 공급" : "양액(비료) 공급", () => {
        const id = Date.now();
        setWeather({ id, kind: key });
        setTimeout(() => setWeather((w) => (w?.id === id ? null : w)), 1600);
      });
      return;
    }
    setTool((t) => (t === key ? null : key));
    if (key === "basket") setPrune(null);
  };

  const remaining = (kind: ActivityKind) => visible.filter((p) => p.kind === kind).length;
  const status = useMemo(() => {
    if (!tool) return "아래 도구를 골라 토마토를 돌봐주세요";
    if (tool === "shears" && !prune) return "전정가위 · 적엽, 곁순제거, 적심, 적과 중에서 할 일을 골라주세요";
    if (targets.length === 0) return `${want ? KIND_LABEL[want] : ""}할 곳을 모두 손질했어요 · 새로고침하면 다시 자라요`;
    if (tool === "shears" && prune) {
      const o = PRUNE_OPTIONS.find((k) => k.kind === prune)!;
      return `${o.label} · ${o.desc} · 반짝이는 곳을 탭하세요`;
    }
    return `수확 · 빨갛게 익은 토마토를 탭하세요 (오늘 ${harvested}개 수확)`;
  }, [tool, prune, want, targets.length, harvested]);

  return (
    <div>
      <SectionTitle><PixelIcon name="camera" /> 내 토마토 라이브</SectionTitle>
      <div className="pixel-border bg-card p-2">
        <div className="relative select-none overflow-hidden border-2 border-foreground" style={{ aspectRatio: "1086 / 1448" }}>
          <img src={plantBg} alt="내 토마토 나무 줄기 화면" width={1086} height={1448} className="absolute inset-0 block h-full w-full" fetchPriority="high" draggable={false} />

          {/* removable parts (images never take taps; see HIT) */}
          {visible.map((p) => (
            <img
              key={p.id}
              src={p.img}
              alt=""
              draggable={false}
              className={cn("pointer-events-none absolute h-auto", want === p.kind && "animate-glint z-10")}
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%` }}
            />
          ))}
          {visible.map((p) => {
            const h = HIT[p.id]!;
            return (
              <button
                key={`hit-${p.id}`}
                type="button"
                aria-label={`${p.label} ${KIND_LABEL[p.kind]}`}
                onClick={() => tapPart(p)}
                className="absolute z-10 cursor-pointer [clip-path:circle(50%)] focus-visible:bg-white/30"
                style={{ left: `${h.cx - h.r}%`, top: `${h.cy - h.r * IMG_RATIO}%`, width: `${h.r * 2}%`, aspectRatio: "1" }}
              />
            );
          })}
          {falling.map((p) => (
            <span key={`fall-${p.id}`} className="pointer-events-none absolute z-10" style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%` }}>
              <img src={p.img} alt="" className={cn("block h-auto w-full", p.kind === "leaf_removal" ? "animate-leaf-drop" : "animate-fall")} />
            </span>
          ))}

          {/* hint cursor on the first target of the chosen tool */}
          {hint && (
            <span className="pointer-events-none absolute z-20" style={{ left: `${HIT[hint.id]!.cx}%`, top: `${HIT[hint.id]!.cy}%`, width: "8.3%" }}>
              <span className="absolute -top-[2.4em] left-[0.6em] flex gap-1 text-[10px]">
                <i className="spark-dash -rotate-[25deg]" />
                <i className="spark-dash" />
                <i className="spark-dash rotate-[25deg]" />
              </span>
              <img src={handImg} alt="" className="animate-tap block h-auto w-full -translate-x-[28%]" />
            </span>
          )}

          {/* water / fertilizer effect */}
          {weather && (
            <span key={weather.id} className="pointer-events-none absolute inset-0 z-20">
              {Array.from({ length: 16 }, (_, i) => (
                <i
                  key={i}
                  className={weather.kind === "water" ? "water-drop" : "feed-spark"}
                  style={{ left: `${8 + ((i * 53) % 84)}%`, animationDelay: `${(i % 6) * 90}ms` }}
                />
              ))}
            </span>
          )}
          {fx.map((e) => (
            <span key={e.id} className="game-text animate-pop pointer-events-none absolute z-30 -translate-x-1/2" style={{ left: `${e.x}%`, top: `${e.y}%` }}>
              {e.text}
            </span>
          ))}

          {/* HUD: today's care hearts */}
          <div
            className="game-panel absolute left-2 top-2 z-30 flex items-center gap-1 px-1.5 py-1"
            aria-label={`오늘의 돌봄 ${hearts.filter(Boolean).length}/3 (물주기·전정·수확)`}
            title="오늘의 돌봄: 물주기 · 전정 · 수확"
          >
            <img src={sunImg} alt="" className="h-7 w-auto" />
            {hearts.map((h, i) => (
              <img key={i} src={h ? heartImg : heartEmptyImg} alt="" className={cn("h-4 w-auto", h && "animate-heart")} />
            ))}
          </div>
          <span className="absolute right-2 top-2 z-30 flex items-center gap-1 border-2 border-foreground bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            <span className="animate-blink inline-block h-1.5 w-1.5 bg-destructive" />
            LIVE
          </span>

          {/* tool bar */}
          <div className="game-panel absolute inset-x-2 bottom-2 z-30 grid grid-cols-4 gap-1.5 p-1.5">
            {TOOLS.map((t) => {
              const selected = tool === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={t.key === "water" || t.key === "fertilize" ? undefined : selected}
                  onClick={() => pickTool(t.key)}
                  className={cn(
                    "game-slot flex flex-col items-center justify-center gap-0.5 px-0.5 pb-1 pt-1.5 text-[10px] font-bold leading-none text-game-frame",
                    selected && "game-slot-on",
                    nudge === t.key && "animate-nudge",
                  )}
                >
                  {t.img ? (
                    <img src={t.img} alt="" draggable={false} className="h-9 w-auto max-w-full object-contain" />
                  ) : (
                    <PixelIcon name="flask" size={34} />
                  )}
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* shears: pick one of the four pruning jobs */}
        {tool === "shears" && (
          <div className="game-panel mt-2 grid grid-cols-4 gap-1.5 p-1.5" role="group" aria-label="전정 작업 고르기">
            {PRUNE_OPTIONS.map((o) => (
              <button
                key={o.kind}
                type="button"
                aria-pressed={prune === o.kind}
                onClick={() => setPrune((k) => (k === o.kind ? null : o.kind))}
                className={cn(
                  "game-slot relative flex flex-col items-center justify-center gap-0.5 px-0.5 pb-1 pt-1 text-[10px] font-bold leading-none text-game-frame",
                  prune === o.kind && "game-slot-on",
                  nudge === o.kind && "animate-nudge",
                )}
              >
                <img src={o.img} alt="" draggable={false} className="h-7 w-auto max-w-full object-contain" />
                {o.label}
                <span className="absolute -right-1 -top-1 border-2 border-game-frame bg-game-spark px-1 text-[9px] leading-tight">{remaining(o.kind)}</span>
              </button>
            ))}
          </div>
        )}

        <p className="mt-2 text-xs font-bold text-muted-foreground">{status}</p>
        {!signedIn && (
          <Link to="/auth" className="mt-1 inline-block text-xs font-bold underline">
            로그인하면 돌본 기록이 다이어리에 저장돼요 →
          </Link>
        )}
      </div>
    </div>
  );
}
