import { PixelIcon } from "@/components/farm/PixelIcon";
import { createFileRoute } from "@tanstack/react-router";
import { Panel, SectionTitle } from "@/components/farm/pixel";

export const Route = createFileRoute("/manual")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 재배 매뉴얼" },
      { name: "description", content: "물주기, 비료주기, 적엽·곁순제거·적심·적과까지 토마토 돌보는 법." },
      { property: "og:title", content: "기프트(Gift) | 재배 매뉴얼" },
      { property: "og:description", content: "물주기, 비료주기, 적엽·곁순제거·적심·적과까지 토마토 돌보는 법." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Manual,
});

const SECTIONS = [
  { icon: "drop" as const, title: "물주기", when: "흙 표면이 마르고 실내 습도가 60% 아래일 때", how: "원격 제어 패널의 물주기를 누르면 500ml가 공급돼요. 습도가 90% 이상이면 쉬어가세요." },
  { icon: "flask" as const, title: "비료주기", when: "꽃이 피고 열매가 맺히는 시기, 1~2주에 한 번", how: "비료주기를 누르면 양액이 공급돼요. 너무 자주 주면 뿌리가 상할 수 있어요." },
  { icon: "leaf" as const, title: "적엽 (잎 따기)", when: "열매 아래쪽의 누렇게 변한 늙은 잎이 보일 때", how: "정지·전정 > 적엽을 고르고 화면 아래쪽 반짝이는 잎을 탭하세요. 바람이 잘 통해 병을 막아줘요." },
  { icon: "scissors" as const, title: "곁순제거", when: "잎과 줄기 사이(잎겨드랑이)에서 새순이 나올 때", how: "정지·전정 > 곁순제거를 고르고 줄기 옆 반짝이는 곳을 탭하세요. 영양이 열매로 모여요." },
  { icon: "up" as const, title: "적심 (순지르기)", when: "원하는 높이까지 자랐거나 수확 40~50일 전", how: "정지·전정 > 적심을 고르고 줄기 맨 위 생장점을 탭하세요. 키 대신 열매를 키워요." },
  { icon: "greenfruit" as const, title: "적과 (열매 솎기)", when: "한 송이에 열매가 너무 많이 달렸을 때", how: "정지·전정 > 적과를 고르고 작은 초록 열매를 탭하세요. 남은 열매가 더 크고 달아져요." },
  { icon: "tomato" as const, title: "수확하기", when: "열매가 전체적으로 빨갛게 익었을 때", how: "원격 제어 패널의 수확하기(바구니)를 누르고 빨간 토마토를 탭하면 수확돼요. 15초 뒤 새 열매가 익어요." },
];

function Manual() {
  return (
    <div className="space-y-5 px-4 pt-5">
      <div>
        <h1 className="text-2xl font-bold"><PixelIcon name="book" size={28} className="mr-2 align-[-4px]" />재배 매뉴얼</h1>
        <p className="text-sm font-bold text-muted-foreground">초보 파머를 위한 토마토 돌보기 가이드</p>
      </div>
      <SectionTitle><PixelIcon name="target" /> 오늘 할 일 찾기</SectionTitle>
      {SECTIONS.map((s) => (
        <Panel key={s.title}>
          <p className="flex items-center gap-2 text-lg font-bold"><PixelIcon name={s.icon} size={24} /> {s.title}</p>
          <p className="mt-1 text-xs font-bold text-primary">언제? {s.when}</p>
          <p className="mt-1 text-sm font-bold">{s.how}</p>
        </Panel>
      ))}
    </div>
  );
}
