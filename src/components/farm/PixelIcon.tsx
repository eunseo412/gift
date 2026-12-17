import { cn } from "@/lib/utils";

// Hand-drawn pixel sprites. Each char is one pixel; "." is transparent.
const C: Record<string, string> = {
  K: "var(--px-ink)",
  W: "var(--px-white)",
  R: "var(--px-red)",
  r: "var(--px-red-dark)",
  G: "var(--px-green)",
  g: "var(--px-green-dark)",
  M: "var(--px-mint)",
  m: "var(--px-mint-light)",
  l: "var(--px-mint-pale)",
  b: "var(--px-water)",
  Y: "var(--px-sun)",
  O: "var(--px-wood)",
  o: "var(--px-wood-dark)",
  P: "var(--px-pink)",
  p: "var(--px-skin)",
  S: "var(--px-gray)",
  A: "var(--px-orange)",
  V: "var(--px-plum)",
};

const SPRITES = {
  drop: ["....K.....", "...KbK....", "...KbK....", "..KbbbK...", "..KbbbK...", ".KbWbbbK..", ".KbWbbbK..", ".KbbbbbK..", "..KbbbK...", "...KKK...."],
  tomato: ["...g.g....", "..KgGgK...", ".KRRgRRK..", "KRWRRRRRK.", "KRWRRRRRK.", "KRRRRRRRK.", "KRRRRRRrK.", ".KRRRRrK..", "..KKKKK...", ".........."],
  leaf: ["......KKK.", "....KKGGK.", "...KGGGGK.", "..KGGgGGK.", ".KGGgGGK..", ".KGgGGK...", ".KgGGK....", "..KKK.....", ".K........", "K........."],
  scissors: ["K.......K.", ".K.....K..", "..K...K...", "...K.K....", "....K.....", "...KSK....", ".KKK.KKK..", "KmmK.KmmK.", "KmmK.KmmK.", ".KK...KK.."],
  can: ["...KKK....", "..K...K...", ".KKKKKKK.K", ".KmmmmmKKK", ".KmmmmmKK.", ".KmWmmmK..", ".KmmmmmK..", ".KmmmmmK..", "..KKKKK...", ".........."],
  flask: ["...KKKK...", "....KK....", "....KK....", "...KWWK...", "..KWWWWK..", ".KmmmmmmK.", "KmmWmmmmmK", "KmmmmmWmmK", "KmmmmmmmmK", ".KKKKKKKK."],
  up: ["....KK....", "...KMMK...", "..KMMMMK..", ".KMMMMMMK.", "KKKMMMMKKK", "..KMMMMK..", "..KMMMMK..", "..KMMMMK..", "..KKKKKK..", ".........."],
  greenfruit: ["....g.....", "...KgK....", "..KGGGK...", ".KGWGGGK..", ".KGGGGGK..", ".KGGGGgK..", "..KGGgK...", "...KKK....", "..........", ".........."],
  basket: ["...KKKK...", "..K....K..", ".K......K.", "KKRRKKRRKK", "KOOOOOOOOK", "KOoOoOoOoK", "KOOOOOOOOK", ".KOoOoOoK.", "..KKKKKK..", ".........."],
  camera: ["..........", "..KKK.....", "KKKKKKKKKK", "KmmmKKmmmK", "KmmKbbKmmK", "KmmKbWKmmK", "KmmKbbKmmK", "KmmmKKmmmK", "KKKKKKKKKK", ".........."],
  gamepad: ["..........", ".KKKKKKKK.", "KmmmmmmmmK", "KmKmmmmRmK", "KKKKmmRmRK", "KmKmmmmRmK", "KmmmmmmmmK", ".KKK..KKK.", "..........", ".........."],
  thermo: ["....KK....", "...KWWK...", "...KWWK...", "...KRWK...", "...KRWK...", "...KRWK...", "..KRRRRK..", "..KRRRRK..", "...KKKK...", ".........."],
  tag: ["KKKKKK....", "KmmmmmK...", "KmKmmmmK..", "KmmmmmmmK.", "KmmmmmmmmK", ".KmmmmmmK.", "..KmmmmK..", "...KmmK...", "....KK....", ".........."],
  target: ["..KKKKKK..", ".KRRRRRRK.", "KRRWWWWRRK", "KRWRRRRWRK", "KRWRKKRWRK", "KRWRKKRWRK", "KRWRRRRWRK", "KRRWWWWRRK", ".KRRRRRRK.", "..KKKKKK.."],
  check: ["..........", "........KK", ".......KMK", "KK....KMK.", "KMK..KMK..", ".KMKKMK...", "..KMMK....", "...KK.....", "..........", ".........."],
  list: ["..KKKKKK..", ".KWWWWWWK.", ".KWKKKKWK.", ".KWWWWWWK.", ".KWKKKWWK.", ".KWWWWWWK.", ".KWKKKKWK.", ".KWWWWWWK.", ".KKKKKKKK.", ".........."],
  notebook: [".KKKKKKK..", "KMKWWWWWK.", "KMKWKKKWK.", "KMKWWWWWK.", "KMKWKKWWK.", "KMKWWWWWK.", "KMKWWWWWK.", "KMKWWWWWK.", ".KKKKKKK..", ".........."],
  book: ["..........", "KKKK..KKKK", "KWWWKKWWWK", "KWKKWKKKWK", "KWWWWKWWWK", "KWKKWKKKWK", "KWWWWKWWWK", "KKKKKKKKKK", "..........", ".........."],
  truck: ["..........", "KKKKKK....", "KmmmmKKKK.", "KmmmmKbbKK", "KmmmmKbbbK", "KmmmmKKKKK", "KKKKKKKKKK", ".KSK..KSK.", "..K....K..", ".........."],
  box: ["..........", ".KKKKKKKK.", "KOOOOOOOOK", "KKKKKKKKKK", "KOOOKKOOOK", "KOOOOOOOOK", "KOOOOOOOOK", "KOOOOOOOOK", "KKKKKKKKKK", ".........."],
  repeat: ["..KKKKK.K.", ".K.....KK.", "K.....KKK.", "K.........", "K........K", ".........K", ".KKK.....K", ".KK.....K.", ".K.KKKKK..", ".........."],
  gift: ["..RR..RR..", ".R..RR..R.", "KKKKKKKKKK", "KmmmRRmmmK", "KKKKRRKKKK", "KmmmRRmmmK", "KmmmRRmmmK", "KmmmRRmmmK", "KKKKKKKKKK", ".........."],
  sprout: ["..........", ".KK....KK.", "KGGK..KGGK", "KGGGKKGGGK", ".KGGKKGGK.", "..KKgKKK..", "....gK....", "...KgK....", "..KOOOOK..", "..KKKKKK.."],
  flower: ["...KKK....", "..KPPPK...", ".KPPYPPK..", ".KPYYYPK..", ".KPPYPPK..", "..KPPPK...", "...KgK....", ".KGKgK....", "..KKgK....", "....K....."],
  sun: ["....Y.....", ".Y..Y..Y..", "..KKKKK...", ".KYYYYYK..", "YKYYYYYKY.", ".KYYYYYK..", "..KKKKK...", ".Y..Y..Y..", "....Y.....", ".........."],
  strawberry: ["...gGg....", "..KgGgK...", ".KRRRRRK..", ".KRWRRWRK.", ".KRRRRRRK.", "..KRWRRK..", "..KRRRRK..", "...KRRK...", "....KK....", ".........."],
  cucumber: ["........KK", ".......KGK", "......KGgK", ".....KGgGK", "....KGgGK.", "...KGgGK..", "..KGgGK...", ".KGgGK....", "KGGK......", "KKK......."],
  melon: ["....KK....", "..KKgKKK..", ".KlGlGlGK.", "KGlGlGlGlK", "KlGlGlGlGK", "KGlGlGlGlK", "KlGlGlGlGK", ".KGlGlGlK.", "..KKKKKK..", ".........."],
  robot: ["....K.....", "....R.....", ".KKKKKKKK.", ".KmmmmmmK.", ".KmKmmKmK.", ".KmmmmmmK.", ".KmKKKKmK.", ".KKKKKKKK.", "..KmmmmK..", "..KKKKKK.."],
  pear: ["....o.....", "....oG....", "...KKK....", "..KYYYK...", "..KYWYK...", ".KYYYYYK..", "KYYYYYYYK.", "KYYYYYYoK.", ".KYYYYoK..", "..KKKKK..."],
  persimmon: ["..........", "...gGGg...", "..KgGGgK..", ".KAAgAAAK.", "KAWAAAAAAK", "KAAAAAAAAK", "KAAAAAAArK", ".KAAAAArK.", "..KKKKKK..", ".........."],
  fig: ["....g.....", "...KgK....", "...KVK....", "..KVVVK...", ".KVWVVVK..", "KVVVVVVVK.", "KVVVVVVVK.", "KVVVVVVrK.", ".KVVVVrK..", "..KKKKK..."],
  kiwi: ["..KKKKKK..", ".KOGGGGOK.", "KOGGGGGGOK", "KGGKGKGGGK", "KGGGWWGKGK", "KGKGWWGGGK", "KGGGKGKGGK", "KOGGGGGGOK", ".KOGGGGOK.", "..KKKKKK.."],
  yuzu: [".....gG...", "....KgGK..", "..KKKKK...", ".KYYYYYK..", "KYWYoYYYK.", "KYYYYYoYK.", "KYoYYYYYK.", "KYYYYoYYK.", ".KYYYYYK..", "..KKKKK..."],
  apple: ["....o.....", "....oGG...", "..KKoKK...", ".KRRRRRK..", "KRWRRRRRK.", "KRWRRRRRK.", "KRRRRRRRK.", "KRRRRRRrK.", ".KRRRRrK..", "..KK.KK..."],
  heart: ["..........", ".KK...KK..", "KRRK.KRRK.", "KRWRKRRRK.", "KRRRRRRRK.", ".KRRRRRK..", "..KRRRK...", "...KRK....", "....K.....", ".........."],
  person: ["...KKKK...", "..KppppK..", "..KKppKK..", "..KppppK..", "...KKKK...", "..KmmmmK..", ".KmmmmmmK.", ".KmmmmmmK.", ".KKKKKKKK.", ".........."],
  house: ["....KK....", "...KMMK...", "..KMMMMK..", ".KMMMMMMK.", "KKKKKKKKKK", ".KmKKmbbK.", ".KmKKmbbK.", ".KmKKmmmK.", ".KKKKKKKK.", ".........."],
  store: ["KKKKKKKKKK", "KMWMWMWMWK", "KKKKKKKKKK", ".KmmmKKmK.", ".KbbmKKmK.", ".KbbmKKmK.", ".KmmmKKmK.", ".KKKKKKKK.", "..........", ".........."],
  signal: ["K.......K.", ".K..K..K..", "..K.K.K...", "....K.....", "...KmK....", "...KmK....", "..KmmmK...", "..KmmmK...", ".KKKKKKK..", ".........."],
  star: ["....K.....", "...KMK....", "KKKKMKKKK.", ".KMMMMMK..", "..KMMMK...", ".KMMKMMK..", ".KK...KK..", "..........", "..........", ".........."],
  tree: ["....K.....", "...KGK....", "..KGGGK...", "...KGK....", "..KGGGK...", ".KGGGGGK..", "KKKKOKKKK.", "....O.....", "...KOK....", ".........."],
  worm: ["..........", "......KKK.", ".....KPPPK", ".KK..KPKPK", "KPPK.KPPK.", "KPPPKPPK..", ".KPPPPK...", "..KKKK....", "..........", ".........."],
  oldleaf: ["....KK.KK...", "...KYYKYYK..", "..KYYYoYYYK.", ".KYYoYoYoYYK", "KYYYYooYYYK.", "KYoYoYoYoYYK", ".KYYYooYYYK.", "..KYoYoYoK..", "...KYYoYK...", "....KKoK....", "......oK....", ".......o...."],
  sucker: ["..KK..KK..", ".KGGKKGGK.", ".KGgGGgGK.", "..KGggGK..", "...KGgK...", "....KgK...", "....KgK...", "....KgK...", "....KgK...", "....KK...."],
  tip: ["....KK....", "...KGGK...", "..KGGGGK..", ".KGKGGKGK.", "..K.KgK.K.", "....KgK...", "....KgK...", "....KgK...", "..........", ".........."],
  stub: ["..........", "..........", "..........", "..........", "..........", "...KKKK...", "...KggK...", "...KgGK...", "...KgGK...", "...KgGK..."],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof SPRITES;

export function PixelIcon({ name, size = 20, className, label }: { name: IconName; size?: number; className?: string; label?: string }) {
  const rows = SPRITES[name];
  const h = rows.length;
  const w = rows[0]?.length ?? 10;
  const rects: { x: number; y: number; w: number; c: string }[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x] ?? ".";
      let len = 1;
      while (row[x + len] === ch) len++;
      const c = C[ch];
      if (c) rects.push({ x, y, w: len, c });
      x += len;
    }
  });
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={cn("inline-block shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.c} />
      ))}
    </svg>
  );
}

// Diary entries saved before icons existed stored an emoji; map them to sprites.
const LEGACY: Record<string, IconName> = { "🌱": "sprout", "🌸": "flower", "🍅": "tomato", "🌿": "leaf", "☀️": "sun", "💧": "drop" };
export function diaryIcon(v: string): IconName {
  if (v in SPRITES) return v as IconName;
  return LEGACY[v] ?? "sprout";
}
