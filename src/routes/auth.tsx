import { PixelIcon } from "@/components/farm/PixelIcon";
import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { toast } from "sonner";
import { Panel } from "@/components/farm/pixel";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { isSupabaseConfigured } from "@/lib/auth-config";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "기프트(Gift) | 로그인" },
      { name: "description", content: "로그인하고 내 스마트팜을 원격으로 돌봐요." },
      { property: "og:title", content: "기프트(Gift) | 로그인" },
      { property: "og:description", content: "로그인하고 내 스마트팜을 원격으로 돌봐요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const btn =
  "pixel-border-sm pixel-press flex w-full items-center justify-center gap-2 bg-card py-2.5 text-sm font-bold";

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [nickname, setNickname] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const emailEnabled = import.meta.env["VITE_SUPABASE_EMAIL_AUTH_ENABLED"] !== "false";

  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-5 px-4 pt-8">
        <h1 className="text-2xl font-bold">로그인 준비 중</h1>
        <Panel className="space-y-3">
          <p className="text-sm font-bold">지금은 게스트로 농장을 둘러보고 돌볼 수 있어요.</p>
          <p className="text-sm text-muted-foreground">
            로그인과 계정별 기록 저장은 준비 중이에요. 게스트 활동은 새로고침하면 사라져요.
          </p>
          <Link to="/" className={btn}>
            내 농장으로 가기
          </Link>
        </Panel>
      </div>
    );
  }

  const oauth = async (p: "google" | "lovable") => {
    try {
      const r = await lovable.auth.signInWithOAuth(p, { redirect_uri: window.location.origin });
      if (r.error) toast.error("로그인에 실패했어요");
      else if (!r.redirected) {
        await qc.invalidateQueries({ queryKey: ["session"] });
        navigate({ to: "/diary" });
      }
    } catch {
      toast.error("로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (mode === "up" && password !== confirm) {
      toast.error("비밀번호가 서로 달라요. 다시 확인해 주세요.");
      return;
    }
    setBusy(true);
    const { error } =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { data: { nickname }, emailRedirectTo: window.location.origin },
          });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (mode === "up") toast.success("확인 메일을 보냈어요. 메일의 링크를 눌러주세요!");
    else {
      await qc.invalidateQueries({ queryKey: ["session"] });
      navigate({ to: "/diary" });
    }
  };

  return (
    <div className="space-y-5 px-4 pt-8">
      <h1 className="text-2xl font-bold">
        <PixelIcon name="sprout" size={28} className="mr-2 align-[-4px]" />
        {mode === "in" ? "로그인" : "회원가입"}
      </h1>
      <Panel className="space-y-3">
        <button type="button" className={btn} onClick={() => oauth("google")}>
          <svg viewBox="0 0 48 48" className="h-[18px] w-[18px]" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          Google로 계속하기
        </button>
        <button type="button" className={btn} onClick={() => oauth("lovable")}>
          <LovableMark className="h-[18px] w-[18px]" />
          Lovable로 계속하기
        </button>
        {emailEnabled && (
          <>
            <p className="text-center text-xs font-bold text-muted-foreground">또는 이메일로</p>
            <form onSubmit={submit} className="space-y-2">
              {mode === "up" && (
                <input aria-label="닉네임" required value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="닉네임" className="w-full border-2 border-foreground bg-background p-2 font-bold outline-hidden" />
              )}
              <input aria-label="이메일" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="이메일" className="w-full border-2 border-foreground bg-background p-2 font-bold outline-hidden" />
              <input aria-label="비밀번호" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="비밀번호 (6자 이상)" className="w-full border-2 border-foreground bg-background p-2 font-bold outline-hidden" />
              {mode === "up" && (
                <>
                  <input aria-label="비밀번호 확인" type="password" required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="비밀번호 확인" className="w-full border-2 border-foreground bg-background p-2 font-bold outline-hidden" />
                  {confirm !== "" && password !== confirm && (
                    <p role="alert" className="text-xs font-bold text-destructive">비밀번호가 서로 달라요.</p>
                  )}
                </>
              )}
              <button type="submit" disabled={busy} className="pixel-border-sm pixel-press w-full bg-primary py-2.5 font-bold text-primary-foreground disabled:opacity-50">
                {mode === "in" ? "로그인" : "가입하기"}
              </button>
            </form>
            <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="w-full text-xs font-bold underline">
              {mode === "in" ? "처음이신가요? 회원가입" : "이미 계정이 있어요. 로그인"}
            </button>
          </>
        )}
      </Panel>
    </div>
  );
}
