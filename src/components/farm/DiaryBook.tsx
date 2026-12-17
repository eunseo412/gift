import { PixelIcon, diaryIcon, type IconName } from "./PixelIcon";
import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getFarmPhotos } from "@/lib/drive.functions";
import { supabase } from "@/integrations/supabase/client";
import { computeBadges, computeChallenges } from "@/lib/badges";
import { countsFrom, fmtTime, useActivities, useDiary, useFriends } from "@/lib/farm-data";
import { useGuestActivities } from "@/lib/guest-store";
import { Link } from "@tanstack/react-router";
import { pageOf } from "@/lib/paging";
import { cn } from "@/lib/utils";
import { ActivityList } from "./ActivityList";
import { SensorPanel } from "./SensorPanel";
import { Bar, Panel, SectionTitle } from "./pixel";

const STICKER_BG: Record<string, string> = {
  sky: "bg-sky",
  accent: "bg-accent",
  leaf: "bg-leaf",
  tomato: "bg-tomato",
  secondary: "bg-pink",
};
const TILT = ["-rotate-6", "rotate-3", "-rotate-2", "rotate-6", "rotate-2", "-rotate-3", "rotate-1", "-rotate-6"];

/** top renders above everything else in the notebook (the worm panel). */
export function DiaryBook({ userId, readOnly, top }: { userId: string | undefined; readOnly?: boolean; top?: ReactNode }) {
  const guest = useGuestActivities();
  const { data: saved } = useActivities(userId);
  const acts = userId ? saved : guest;
  const { data: diary } = useDiary(userId);
  const [page, setPage] = useState(0);
  const shown = pageOf(diary ?? [], page);
  const { data: friends } = useFriends(readOnly ? undefined : userId);
  const counts = countsFrom(acts, friends?.length ?? 0, diary?.length ?? 0);
  const badges = computeBadges(counts);
  const challenges = computeChallenges(counts);

  return (
    <div className="space-y-5">
      {top}

      <div>
        <SectionTitle><PixelIcon name="notebook" /> 성장 일기</SectionTitle>
        {!readOnly && userId && <DiaryForm userId={userId} />}
        {!readOnly && !userId && (
          <Link to="/auth" className="pixel-border-sm pixel-press inline-block bg-accent px-3 py-1.5 text-xs font-bold">
            로그인하면 일기 쓰기·기록 저장·친구 추가를 할 수 있어요 →
          </Link>
        )}
        <div className="notebook pixel-border mt-3 space-y-3 p-4">
          {!diary || diary.length === 0 ? (
            <p className="text-sm font-bold text-muted-foreground">아직 쓴 일기가 없어요.</p>
          ) : (
            shown.items.map((d) => (
              <div key={d.id} className="flex gap-3">
                <PixelIcon name={diaryIcon(d.emoji)} size={28} />
                <div>
                  <p className="text-[11px] font-bold text-muted-foreground">{fmtTime(d.created_at)}</p>
                  <p className="text-sm font-bold">{d.body}</p>
                </div>
              </div>
            ))
          )}
          {shown.pages > 1 && (
            <div className="flex items-center justify-between gap-2 border-t-2 border-dashed border-muted pt-3">
              <button
                type="button"
                aria-label="최근 일기 보기"
                disabled={shown.page === 0}
                onClick={() => setPage(shown.page - 1)}
                className="pixel-border-sm pixel-press bg-card px-3 py-1 text-sm font-bold disabled:opacity-40"
              >
                ←
              </button>
              <span className="text-xs font-bold text-muted-foreground">{shown.page + 1} / {shown.pages}</span>
              <button
                type="button"
                aria-label="이전 일기 보기"
                disabled={shown.page === shown.pages - 1}
                onClick={() => setPage(shown.page + 1)}
                className="pixel-border-sm pixel-press bg-card px-3 py-1 text-sm font-bold disabled:opacity-40"
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>

      <div>
        <SectionTitle><PixelIcon name="camera" /> 스마트팜 사진</SectionTitle>
        <FarmPhotos />
      </div>

      <div>
        <SectionTitle><PixelIcon name="thermo" /> 오늘의 환경</SectionTitle>
        <SensorPanel />
      </div>

      <div>
        <SectionTitle><PixelIcon name="tag" /> 스티커 컬렉션</SectionTitle>
        <div className="notebook pixel-border grid grid-cols-4 gap-x-2 gap-y-4 p-4">
          {badges.map((b, i) => (
            <div key={b.id} className="flex flex-col items-center gap-1 text-center" title={b.desc}>
              <span
                className={cn(
                  "flex h-14 w-14 items-center justify-center text-2xl",
                  b.earned ? cn("sticker", STICKER_BG[b.color], TILT[i % TILT.length]) : "border-2 border-dashed border-muted-foreground/50 opacity-40 grayscale",
                )}
              >
                {b.earned ? <PixelIcon name={b.icon} size={32} /> : "?"}
              </span>
              <span className={cn("text-[10px] font-bold leading-tight", !b.earned && "text-muted-foreground")}>{b.name}</span>
            </div>
          ))}
        </div>
        <p className="mt-1 text-xs font-bold text-muted-foreground">
          {badges.filter((b) => b.earned).length} / {badges.length}개 모음
        </p>
      </div>

      <div>
        <SectionTitle><PixelIcon name="target" /> 도전과제</SectionTitle>
        <Panel className="space-y-3">
          {challenges.map((c) => (
            <div key={c.id}>
              <div className="flex justify-between text-sm font-bold">
                <span>{c.current >= c.target && <PixelIcon name="check" size={14} className="mr-1 align-[-2px]" />}{c.title}</span>
                <span className="text-muted-foreground">{c.current}/{c.target}</span>
              </div>
              <Bar value={(c.current / c.target) * 100} className="bg-leaf" />
            </div>
          ))}
        </Panel>
      </div>

      <div>
        <SectionTitle><PixelIcon name="list" /> 최근 활동</SectionTitle>
        <ActivityList items={acts} />
      </div>
    </div>
  );
}

const ICONS: IconName[] = ["sprout", "flower", "tomato", "leaf", "sun", "drop"];

function DiaryForm({ userId }: { userId: string }) {
  const [body, setBody] = useState("");
  const [emoji, setEmoji] = useState<IconName>("sprout");
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: async () => {
      const { data: s } = await supabase.auth.getSession();
      const uid = s.session?.user.id ?? (await supabase.auth.getUser()).data.user?.id ?? userId;
      if (!uid) throw new Error("로그인이 필요해요");
      const { error } = await supabase.from("diary_entries").insert({ user_id: uid, emoji, body: body.trim() });
      if (error) {
        if (error.code === "42501") throw new Error("로그인 세션이 만료됐어요. 다시 로그인해 주세요");
        throw error;
      }
    },
    onSuccess: () => {
      setBody("");
      toast.success("일기를 저장했어요");
      qc.invalidateQueries({ queryKey: ["diary"] });
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <form
      className="pixel-border space-y-2 bg-card p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (body.trim()) save.mutate();
      }}
    >
      <div className="flex gap-1">
        {ICONS.map((em) => (
          <button key={em} type="button" onClick={() => setEmoji(em)} aria-label={em} className={cn("flex h-9 w-9 items-center justify-center border-2", emoji === em ? "border-foreground bg-accent" : "border-transparent")}>
            <PixelIcon name={em} size={24} />
          </button>
        ))}
      </div>
      <textarea
        aria-label="오늘의 일기"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={300}
        rows={2}
        placeholder="오늘 토마토는 어땠나요?"
        className="w-full border-2 border-foreground bg-background p-2 text-sm font-bold outline-hidden"
      />
      <button type="submit" disabled={save.isPending || !body.trim()} className="pixel-border-sm pixel-press bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-50">
        일기 쓰기
      </button>
    </form>
  );
}

function FarmPhotos() {
  const { data, isLoading } = useQuery({ queryKey: ["farm-photos"], queryFn: () => getFarmPhotos(), staleTime: 5 * 60_000 });
  const photos = data?.photos ?? [];
  return (
    <div className="notebook pixel-border grid grid-cols-2 gap-4 p-4">
      {isLoading && <p className="col-span-2 text-sm font-bold text-muted-foreground">사진 불러오는 중…</p>}
      {!isLoading && photos.length === 0 && (
        <p className="col-span-2 text-sm font-bold text-muted-foreground">{data?.error ?? "아직 올라온 사진이 없어요."}</p>
      )}
      {photos.map((p, i) => (
        <figure
          key={p.id}
          className={cn("border-2 border-foreground bg-card p-1.5 pb-2 shadow-[3px_3px_0_0_var(--foreground)]", i % 2 ? "rotate-2" : "-rotate-2")}
        >
          <img src={`/api/farm-photo/${p.id}`} alt={`스마트팜 사진 ${fmtTime(p.createdTime)}`} loading="lazy" className="aspect-square w-full bg-muted object-cover" />
          <figcaption className="mt-1 text-center text-[11px] font-bold">{fmtTime(p.createdTime)}</figcaption>
        </figure>
      ))}
    </div>
  );
}
