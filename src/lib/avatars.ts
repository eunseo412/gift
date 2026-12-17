import a1 from "@/assets/avatars/avatar-1.png";
import a2 from "@/assets/avatars/avatar-2.png";
import a3 from "@/assets/avatars/avatar-3.png";
import a4 from "@/assets/avatars/avatar-4.png";
import a5 from "@/assets/avatars/avatar-5.png";
import a6 from "@/assets/avatars/avatar-6.png";

/** profiles.avatar holds "preset:<n>" for a built-in avatar or "upload:<storage path>" for an uploaded photo. */
export const PRESET_AVATARS = [
  { value: "preset:1", src: a1, label: "밀짚모자 땋은머리 파머" },
  { value: "preset:2", src: a2, label: "초록 모자 파머" },
  { value: "preset:3", src: a3, label: "빨간 두건 파머" },
  { value: "preset:4", src: a4, label: "밀짚모자 곱슬머리 파머" },
  { value: "preset:5", src: a5, label: "안경 쓴 파머" },
  { value: "preset:6", src: a6, label: "파란 멜빵 파머" },
] as const;

export const DEFAULT_AVATAR = "preset:1";
export const AVATAR_BUCKET = "avatars";

export function presetSrc(value: string | null | undefined): string {
  return PRESET_AVATARS.find((p) => p.value === value)?.src ?? a1;
}

export function uploadPath(value: string | null | undefined): string | null {
  return value?.startsWith("upload:") ? value.slice("upload:".length) : null;
}
