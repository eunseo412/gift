/** Farmer level: experience comes from care actions, diary entries and worms received. */
export const XP_PER_ACTION = 10;
export const XP_PER_DIARY = 20;
export const XP_PER_WORM = 5;
export const XP_PER_LEVEL = 100;

export function computeLevel(counts: { actions: number; diary: number; worms: number }) {
  const parts = [
    { label: "농장 돌보기", icon: "can", count: counts.actions, xp: counts.actions * XP_PER_ACTION },
    { label: "성장 일기", icon: "notebook", count: counts.diary, xp: counts.diary * XP_PER_DIARY },
    { label: "받은 지렁이", icon: "worm", count: counts.worms, xp: counts.worms * XP_PER_WORM },
  ] as const;
  const xp = parts.reduce((sum, p) => sum + p.xp, 0);
  return {
    level: Math.floor(xp / XP_PER_LEVEL) + 1,
    xp,
    /** Experience earned inside the current level, 0..XP_PER_LEVEL-1. */
    current: xp % XP_PER_LEVEL,
    toNext: XP_PER_LEVEL - (xp % XP_PER_LEVEL),
    parts,
  };
}
