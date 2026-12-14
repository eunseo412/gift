import type { IconName } from "@/components/farm/PixelIcon";
export type ActivityKind =
  | "water"
  | "fertilize"
  | "leaf_removal"
  | "sucker_removal"
  | "topping"
  | "fruit_thinning"
  | "harvest";

export const PRUNE_KINDS: { kind: ActivityKind; label: string; icon: IconName; desc: string }[] = [
  { kind: "leaf_removal", label: "적엽", icon: "leaf", desc: "아래쪽 늙은 잎 따기" },
  { kind: "sucker_removal", label: "곁순제거", icon: "scissors", desc: "잎겨드랑이 곁순 따기" },
  { kind: "topping", label: "적심", icon: "up", desc: "줄기 끝 생장점 자르기" },
  { kind: "fruit_thinning", label: "적과", icon: "greenfruit", desc: "작은 열매 솎아내기" },
];

export type Counts = Partial<Record<ActivityKind, number>> & { friends?: number; diary?: number };

export type Badge = { id: string; name: string; icon: IconName; desc: string; color: string; earned: boolean };

export function computeBadges(c: Counts): Badge[] {
  const n = (k: ActivityKind) => c[k] ?? 0;
  const pruneAll = PRUNE_KINDS.every((p) => n(p.kind) > 0);
  const pruneAny = PRUNE_KINDS.some((p) => n(p.kind) > 0);
  return [
    { id: "first_water", name: "첫 물주기", icon: "drop", desc: "물을 처음 줬어요", color: "sky", earned: n("water") >= 1 },
    { id: "water_master", name: "물주기 장인", icon: "can", desc: "물주기 10번", color: "sky", earned: n("water") >= 10 },
    { id: "nutri", name: "영양 만점", icon: "flask", desc: "비료주기 3번", color: "accent", earned: n("fertilize") >= 3 },
    { id: "prune_start", name: "가위손 입문", icon: "scissors", desc: "첫 정지·전정", color: "leaf", earned: pruneAny },
    { id: "prune_master", name: "전정 마스터", icon: "sprout", desc: "적엽·곁순·적심·적과 모두", color: "leaf", earned: pruneAll },
    { id: "first_harvest", name: "첫 수확", icon: "tomato", desc: "토마토를 처음 땄어요", color: "tomato", earned: n("harvest") >= 1 },
    { id: "friend", name: "이웃 농부", icon: "heart", desc: "친구 1명 추가", color: "secondary", earned: (c.friends ?? 0) >= 1 },
    { id: "writer", name: "기록왕", icon: "notebook", desc: "일기 3번 쓰기", color: "accent", earned: (c.diary ?? 0) >= 3 },
  ];
}

export type Challenge = { id: string; title: string; current: number; target: number };

export function computeChallenges(c: Counts): Challenge[] {
  const n = (k: ActivityKind) => c[k] ?? 0;
  return [
    { id: "w", title: "물 10번 주기", current: Math.min(n("water"), 10), target: 10 },
    { id: "p", title: "정지·전정 4종 모두 해보기", current: PRUNE_KINDS.filter((p) => n(p.kind) > 0).length, target: 4 },
    { id: "h", title: "토마토 5개 수확하기", current: Math.min(n("harvest"), 5), target: 5 },
    { id: "f", title: "친구 3명 사귀기", current: Math.min(c.friends ?? 0, 3), target: 3 },
  ];
}
