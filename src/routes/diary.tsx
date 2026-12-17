import { PixelIcon } from "@/components/farm/PixelIcon";
import { createFileRoute, Link, useHydrated, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { WormCount } from "@/components/farm/WormCount";
import { Panel } from "@/components/farm/pixel";
import { DiaryBook } from "@/components/farm/DiaryBook";
import { supabase } from "@/integrations/supabase/client";
import { sessionQuery, useMe } from "@/lib/farm-data";

export const Route = createFileRoute("/diary")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 다이어리" },
      { name: "description", content: "로그인하면 스마트팜 사진, 환경 기록, 스티커와 도전과제를 모은 내 농장 수첩을 볼 수 있어요." },
      { property: "og:title", content: "기프트(Gift) | 다이어리" },
      { property: "og:description", content: "스마트팜 농장 수첩" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiaryPage,
});

function DiaryPage() {
  const { data: session } = useQuery(sessionQuery);
  // The server never knows the session, so wait for hydration before choosing signed-in or signed-out content.
  const hydrated = useHydrated();
  const user = hydrated ? session : undefined;
  const { data: me } = useMe();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/diary", replace: true });
  };
  if (!user) {
    return (
      <div className="space-y-5 px-4 pt-5">
        <h1 className="text-2xl font-bold">다이어리</h1>
        <Panel>
          {user === null ? (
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
        </Panel>
      </div>
    );
  }
  return (
    <div className="space-y-5 px-4 pt-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-muted-foreground"><PixelIcon name="notebook" size={14} className="mr-1 align-[-2px]" />{me?.nickname ? `${me.nickname}의` : "우리"} 농장 수첩</p>
          <h1 className="text-2xl font-bold">다이어리</h1>
        </div>
        <Link
          to="/friends"
          className="pixel-border-sm pixel-press flex shrink-0 items-center gap-1 bg-accent px-3 py-1.5 text-sm font-bold"
        >
          <PixelIcon name="person" size={16} /> 친구
        </Link>
      </div>
      <DiaryBook
        userId={user.id}
        top={
          <Panel>
            <WormCount userId={user.id} />
            <p className="mt-1 text-xs font-bold text-muted-foreground">친구들이 내 다이어리에 놀러 와서 선물한 지렁이를 모두 합친 수예요.</p>
          </Panel>
        }
      />
      <button type="button" onClick={signOut} className="text-xs font-bold text-muted-foreground underline">
        로그아웃
      </button>
    </div>
  );
}
