import { PixelIcon } from "@/components/farm/PixelIcon";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DiaryBook } from "@/components/farm/DiaryBook";
import { useProfile } from "@/lib/farm-data";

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
  return (
    <div className="space-y-5 px-4 pt-5">
      <Link to="/friends" className="text-sm font-bold text-muted-foreground">← 친구 목록</Link>
      <h1 className="text-2xl font-bold"><PixelIcon name="house" size={28} className="mr-2 align-[-4px]" />{p?.nickname ?? "친구"}의 다이어리</h1>
      <DiaryBook userId={userId} readOnly />
    </div>
  );
}
