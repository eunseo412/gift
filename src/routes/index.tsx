import { useState } from "react";
import { PixelIcon } from "@/components/farm/PixelIcon";
import { Link, createFileRoute, useHydrated } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ProfileEditor, useAvatarSrc } from "@/components/farm/ProfileEditor";
import { WormCount } from "@/components/farm/WormCount";
import { LevelButton } from "@/components/farm/LevelButton";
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
  const { data: session } = useQuery(sessionQuery);
  // The server never knows the session, so wait for hydration before showing signed-in or signed-out content.
  const hydrated = useHydrated();
  const user = hydrated ? session : undefined;
  const { data: me } = useMe();
  const [editing, setEditing] = useState(false);
  const avatar = useAvatarSrc(me?.avatar);
  const { data: saved } = useActivities(user?.id);
  const guest = useGuestActivities();
  const care = todayCare(user ? saved : guest);
  const careCount = Number(care.water) + Number(care.prune) + Number(care.harvest);
  return (
    <div className="space-y-5 px-4 pt-5">
      <h1 className="text-2xl font-bold leading-snug">
        {user && me && (
          <>
            {me.nickname} 파머님,
            <br />
          </>
        )}
        오늘도 힘내세요! <PixelIcon name="heart" size={22} className="align-[-3px]" />
      </h1>
      <Panel>
        {user && me ? (
          <div className="flex items-center gap-4">
            <div className="pixel-border-sm h-16 w-16 shrink-0 bg-secondary">
              {avatar.src && (
                <img
                  src={avatar.src}
                  alt="프로필 사진"
                  width={256}
                  height={256}
                  className={`h-full w-full object-cover ${avatar.photo ? "" : "pixelated"}`}
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-lg font-bold">{me.nickname}_파머</p>
                <LevelButton className="shrink-0 border-2 border-foreground bg-accent px-2 py-0.5 text-xs" />
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="pixel-border-sm pixel-press ml-auto shrink-0 bg-secondary px-2 py-0.5 text-xs font-bold"
                >
                  수정
                </button>
              </div>
              <p className="mt-1 text-sm font-bold text-muted-foreground"><PixelIcon name="tomato" size={14} className="mr-1 align-[-2px]" />토마토 팜 · 개화·착과 단계</p>
              <WormCount userId={me.id} compact />
            </div>
          </div>
        ) : user === null ? (
          <div className="flex min-h-16 items-center justify-between gap-3">
            <p className="text-lg font-bold">로그인을 해 주세요.</p>
            <Link
              to="/auth"
              className="pixel-border-sm pixel-press shrink-0 bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"
            >
              로그인
            </Link>
          </div>
        ) : (
          <div className="min-h-16" />
        )}
        {user !== undefined && (
          <p className="mt-2 text-[11px] font-bold text-muted-foreground">
            오늘의 돌봄 {careCount}/3 · {careCount === 3 ? "완벽해요!" : "물주기·전정·수확으로 하트를 채워요"}
          </p>
        )}
      </Panel>
      {editing && me && <ProfileEditor me={me} onClose={() => setEditing(false)} />}
      <PlantStage signedIn={!!user} today={care} />
      <div>
        <SectionTitle><PixelIcon name="signal" /> 실시간 센서</SectionTitle>
        <SensorPanel />
      </div>
    </div>
  );
}
