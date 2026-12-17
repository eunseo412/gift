import { PixelIcon } from "@/components/farm/PixelIcon";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DiaryBook } from "@/components/farm/DiaryBook";
import { toast } from "sonner";
import { WormCount } from "@/components/farm/WormCount";
import { Panel } from "@/components/farm/pixel";
import { useGiftWorm, useProfile } from "@/lib/farm-data";

export const Route = createFileRoute("/_authenticated/friends_/$userId")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 친구 다이어리" },
      { name: "description", content: "친구의 농장 수첩을 구경해요." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "기프트(Gift) | 친구 다이어리" },
      { property: "og:description", content: "친구의 농장 수첩" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FriendDiary,
});

function FriendDiary() {
  const { userId } = Route.useParams();
  const { data: p } = useProfile(userId);
  const gift = useGiftWorm(userId);
  const name = p?.nickname ?? "친구";
  return (
    <div className="space-y-5 px-4 pt-5">
      <Link to="/friends" className="text-sm font-bold text-muted-foreground">← 친구 목록</Link>
      <h1 className="text-2xl font-bold"><PixelIcon name="house" size={28} className="mr-2 align-[-4px]" />{p?.nickname ?? "친구"}의 다이어리</h1>
      <DiaryBook
        userId={userId}
        readOnly
        top={
          <Panel className="space-y-3">
            <WormCount userId={userId} label={`${name}의 지렁이`} />
            <p className="text-xs font-bold text-muted-foreground">
              이 농장에 살고 있는 지렁이 수예요. 지렁이를 선물해 응원해 보세요.
            </p>
            <button
              type="button"
              disabled={gift.isPending}
              onClick={() =>
                gift.mutate(undefined, {
                  onSuccess: () => toast.success(`${name}에게 지렁이를 선물했어요`),
                  onError: (e) => toast.error(e.message),
                })
              }
              className="pixel-border-sm pixel-press flex w-full items-center justify-center gap-2 bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              <PixelIcon name="worm" size={20} />
              지렁이 선물하기
            </button>
          </Panel>
        }
      />
    </div>
  );
}
