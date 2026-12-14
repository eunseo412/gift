import { PixelIcon } from "@/components/farm/PixelIcon";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import avatar from "@/assets/avatar-farmer.png";
import { ActivityList } from "@/components/farm/ActivityList";
import { PlantStage, type TodayCare } from "@/components/farm/PlantStage";
import { SensorPanel } from "@/components/farm/SensorPanel";
import { Panel, SectionTitle } from "@/components/farm/pixel";
import { PRUNE_KINDS } from "@/lib/badges";
import { sessionQuery, useActivities, useMe } from "@/lib/farm-data";
import { useGuestActivities } from "@/lib/guest-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 내 농장" },
      { name: "description", content: "내 토마토 줄기를 실시간으로 보며 물주기·비료·정지전정·수확을 해보세요." },
      { property: "og:title", content: "기프트(Gift) | 내 농장" },
      { property: "og:description", content: "내 토마토 줄기를 실시간으로 보며 원격으로 돌봐요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PRUNE = new Set<string>(PRUNE_KINDS.map((p) => p.kind));

function todayCare(items: { kind: string; created_at: string }[] | undefined): TodayCare {
  const today = new Date().toDateString();
  const kinds = new Set((items ?? []).filter((a) => new Date(a.created_at).toDateString() === today).map((a) => a.kind));
  return { water: kinds.has("water"), prune: [...kinds].some((k) => PRUNE.has(k)), harvest: kinds.has("harvest") };
}

function Index() {
  const { data: user } = useQuery(sessionQuery);
  const { data: me } = useMe();
  const { data: saved } = useActivities(user?.id);
  const guest = useGuestActivities();
  const acts = user ? saved : guest;
  const name = me?.nickname ?? "새싹";
  const care = todayCare(acts);
  const careCount = Number(care.water) + Number(care.prune) + Number(care.harvest);
  return (
    <div className="space-y-5 px-4 pt-5">
      <Panel className="flex items-center gap-3 p-3">
        <img src={avatar} alt="파머 아바타" width={512} height={512} className="pixel-border-sm pixelated h-14 w-14 shrink-0 bg-secondary object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold leading-snug">
            {name} 파머님, 오늘도 힘내세요! <PixelIcon name="heart" size={16} className="align-[-2px]" />
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <span className="border-2 border-foreground bg-accent px-1.5 text-[11px] text-foreground">Lv.7</span>
            <PixelIcon name="tomato" size={13} /> 토마토 팜 · 개화·착과 단계
          </p>
          <p className="mt-1 text-[11px] font-bold text-muted-foreground">
            오늘의 돌봄 {careCount}/3 · {careCount === 3 ? "완벽해요!" : "물주기·전정·수확으로 하트를 채워요"}
          </p>
        </div>
      </Panel>
      <PlantStage signedIn={!!user} today={care} />
      <div>
        <SectionTitle><PixelIcon name="signal" /> 실시간 센서</SectionTitle>
        <SensorPanel />
      </div>
      <div>
        <SectionTitle><PixelIcon name="list" /> 최근 활동</SectionTitle>
        <ActivityList items={acts} />
      </div>
    </div>
  );
}
