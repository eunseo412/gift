import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { LevelButton } from "@/components/farm/LevelButton";
import { PixelIcon } from "@/components/farm/PixelIcon";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/lib/auth-config";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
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
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "기프트(Gift) | 원격 스마트팜" },
      { name: "description", content: "내 토마토를 원격으로 돌보고, 다이어리에 기록하고, 친구 농장에 놀러가요." },
      { name: "author", content: "기프트(Gift)" },
      { property: "og:title", content: "기프트(Gift) | 원격 스마트팜" },
      { property: "og:description", content: "내 토마토를 원격으로 돌보고, 다이어리에 기록하고, 친구 농장에 놀러가요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: "https://cdn.jsdelivr.net/gh/neodgm/neodgm-webfont@latest/neodgm/style.css" },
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
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") {
        queryClient.setQueryData(["session"], session?.user ?? null);
        return;
      }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      queryClient.setQueryData(["session"], session?.user ?? null);
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="bg-shell min-h-screen md:py-8">
        <div className="md:pixel-border mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-background md:min-h-[calc(100vh-4rem)]">
          <header className="sticky top-0 z-40 flex items-center justify-between border-b-[3px] border-foreground bg-card px-4 py-3">
            <Link to="/" className="flex items-center gap-2">
              <span className="pixel-border-sm flex h-9 w-9 items-center justify-center bg-accent">
                <PixelIcon name="gift" size={22} />
              </span>
              <div className="leading-tight">
                <p className="text-lg font-bold">기프트</p>
                <p className="text-[10px] font-bold tracking-[0.18em] text-muted-foreground">REMOTE SMART FARM</p>
              </div>
            </Link>
            <LevelButton icon className="pixel-border-sm bg-secondary px-2 py-1 text-xs" />
          </header>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <main className="flex-1 pb-24">
            <Outlet />
          </main>
        </div>
        <BottomNav />
      </div>
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}

const NAV = [
  { to: "/", label: "내 농장", icon: "house" },
  { to: "/diary", label: "다이어리", icon: "notebook" },
  { to: "/market", label: "마켓", icon: "store" },
  { to: "/manual", label: "매뉴얼", icon: "book" },
  { to: "/delivery", label: "배송", icon: "truck" },
] as const;

function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[430px] -translate-x-1/2 border-t-[3px] border-foreground bg-card">
      <div className="grid grid-cols-5">
        {NAV.map(({ to, label, icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/" }}
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold text-muted-foreground transition-colors hover:bg-secondary"
            activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
          >
            <PixelIcon name={icon} size={22} />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
