import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  type ErrorComponentProps,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="pixel-border max-w-md bg-card p-8 text-center">
        <h1 className="text-7xl font-bold">404</h1>
        <h2 className="mt-4 text-xl font-bold">길을 잃었어요!</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          찾으시는 페이지가 없거나 이사를 갔어요.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="pixel-border-sm pixel-press inline-flex items-center justify-center bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            내 농장으로 가기
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="pixel-border max-w-md bg-card p-8 text-center">
        <h1 className="text-xl font-bold">농장에 잠시 문제가 생겼어요</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          새로고침하거나 내 농장으로 돌아가 주세요.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="pixel-border-sm pixel-press bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            다시 시도
          </button>
          <a
            href="/"
            className="pixel-border-sm pixel-press bg-card px-4 py-2 text-sm font-bold"
          >
            내 농장으로
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "기프트(Gift) — 내 손안의 원격 스마트팜" },
      {
        name: "description",
        content:
          "도시에서도 내가 직접 기르는 즐거움. 실시간 CCTV와 IoT 센서로 원격 재배하고, 수확물은 집으로 배송받는 스마트팜 구독 서비스 기프트.",
      },
      { name: "author", content: "기프트(Gift)" },
      { property: "og:title", content: "기프트(Gift) — 내 손안의 원격 스마트팜" },
      {
        property: "og:description",
        content:
          "실시간 CCTV와 IoT 센서로 원격 재배하고, 수확물은 집으로 배송받는 스마트팜 구독 서비스.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://cdn.jsdelivr.net" },
      {
        rel: "stylesheet",
        href: "https://cdn.jsdelivr.net/gh/neodgm/neodgm-webfont@latest/neodgm/style.css",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-shell md:py-8">
        <div className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-background md:min-h-[calc(100vh-4rem)] md:pixel-frame">
          <AppHeader />
          <main className="flex-1 pb-24">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
          </main>
        </div>
        <BottomNav />
      </div>
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
