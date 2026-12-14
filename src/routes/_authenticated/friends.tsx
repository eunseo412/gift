import { PixelIcon } from "@/components/farm/PixelIcon";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Panel, SectionTitle } from "@/components/farm/pixel";
import { supabase } from "@/integrations/supabase/client";
import { useFriends, useMe } from "@/lib/farm-data";

export const Route = createFileRoute("/_authenticated/friends")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 친구" },
      { name: "description", content: "친구 코드로 친구를 추가하고 친구의 다이어리에 놀러가요." },
      { property: "og:title", content: "기프트(Gift) | 친구" },
      { property: "og:description", content: "친구 다이어리 방문하기" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FriendsPage,
});

function FriendsPage() {
  const { data: me } = useMe();
  const { data: friends } = useFriends(me?.id);
  const [code, setCode] = useState("");
  const qc = useQueryClient();
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("add_friend", { code });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      setCode("");
      toast.success("친구가 됐어요!");
      qc.invalidateQueries({ queryKey: ["friends"] });
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="space-y-5 px-4 pt-5">
      <h1 className="text-2xl font-bold"><PixelIcon name="heart" size={28} className="mr-2 align-[-4px]" />친구</h1>
      <Panel>
        <p className="text-sm font-bold text-muted-foreground">내 친구 코드</p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-3xl font-bold tracking-[0.2em]">{me?.friend_code ?? "······"}</span>
          <button
            type="button"
            onClick={() => me && navigator.clipboard.writeText(me.friend_code).then(() => toast("코드를 복사했어요"))}
            className="pixel-border-sm pixel-press bg-secondary px-3 py-1 text-xs font-bold"
          >
            복사
          </button>
        </div>
      </Panel>
      <div>
        <SectionTitle><PixelIcon name="person" /> 친구 추가</SectionTitle>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim()) add.mutate();
          }}
        >
          <input
            aria-label="친구 코드"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={6}
            placeholder="친구 코드 6자리"
            className="pixel-border-sm min-w-0 flex-1 bg-card px-3 py-2 font-bold tracking-widest outline-hidden"
          />
          <button type="submit" disabled={add.isPending} className="pixel-border-sm pixel-press bg-primary px-4 font-bold text-primary-foreground">
            추가
          </button>
        </form>
      </div>
      <div>
        <SectionTitle><PixelIcon name="heart" /> 내 친구들</SectionTitle>
        <Panel className="space-y-2">
          {!friends || friends.length === 0 ? (
            <p className="text-sm font-bold text-muted-foreground">아직 친구가 없어요. 코드를 나눠보세요!</p>
          ) : (
            friends.map((f) => (
              <Link
                key={f.id}
                to="/friends/$userId"
                params={{ userId: f.id }}
                className="flex items-center justify-between border-b-2 border-dashed border-muted pb-2 font-bold last:border-0"
              >
                <span><PixelIcon name="person" size={18} className="mr-1 align-[-3px]" />{f.nickname}</span>
                <span className="text-xs text-primary">다이어리 구경 →</span>
              </Link>
            ))
          )}
        </Panel>
      </div>
    </div>
  );
}
