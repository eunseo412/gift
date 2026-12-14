import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sessionQuery, useLogActivity } from "@/lib/farm-data";
import { useGuestActivities } from "@/lib/guest-store";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: new Proxy({}, { get() { throw new Error("Unconfigured backend was accessed"); } }),
}));

describe("deployment without Supabase credentials", () => {
  beforeEach(() => {
    for (const key of ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"]) {
      vi.stubEnv(key, "");
    }
  });
  afterEach(() => vi.unstubAllEnvs());

  it("treats the visitor as signed out without accessing the backend", async () => {
    const client = new QueryClient();
    expect(await client.fetchQuery(sessionQuery)).toBeNull();
    client.clear();
  });

  it("records farm actions in the guest diary", async () => {
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result, unmount } = renderHook(() => ({ log: useLogActivity(), activities: useGuestActivities() }), { wrapper });
    await act(async () => {
      await result.current.log.mutateAsync({ kind: "water", label: "게스트 물주기" });
    });
    expect(result.current.activities[0]).toMatchObject({ kind: "water", label: "게스트 물주기" });
    unmount();
    client.clear();
  });
});
