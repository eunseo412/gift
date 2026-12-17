import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { ActivityKind, Counts } from "./badges";
import { getSensors } from "./sensors.functions";
import { addGuestActivity } from "./guest-store";
import { isSupabaseConfigured } from "./auth-config";

export async function getCurrentUser() {
  if (typeof window === "undefined" || !isSupabaseConfigured()) return null;
  const { data: s } = await supabase.auth.getSession();
  if (s.session?.user) return s.session.user;
  const { data: u } = await supabase.auth.getUser();
  return u.user ?? null;
}

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: getCurrentUser,
});

export function useMe() {
  const { data: user } = useQuery(sessionQuery);
  return useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
      if (error) throw error;
      return data;
    },
  });
}

export function useProfile(userId: string) {
  return useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useActivities(userId: string | undefined) {
  return useQuery({
    queryKey: ["activities", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activities")
        .select("*")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
  });
}

export function useDiary(userId: string | undefined) {
  return useQuery({
    queryKey: ["diary", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("diary_entries")
        .select("*")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
  });
}

export function useFriends(userId: string | undefined) {
  return useQuery({
    queryKey: ["friends", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("friendships").select("friend_id").eq("user_id", userId!);
      if (error) throw error;
      const ids = data.map((f) => f.friend_id);
      if (ids.length === 0) return [];
      const { data: profiles, error: e2 } = await supabase.from("profiles").select("*").in("id", ids);
      if (e2) throw e2;
      return profiles;
    },
  });
}

/** Total worms a farm has received (a popularity count); visible to the owner and their friends. */
export function useWormCount(userId: string | undefined) {
  return useQuery({
    queryKey: ["worms", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("worm_count", { farmer: userId! });
      if (error) throw error;
      return data ?? 0;
    },
  });
}

export function useGiftWorm(friendId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("gift_worm", { friend: friendId });
      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["worms", friendId] });
    },
  });
}

export function useLogActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ kind, label }: { kind: ActivityKind; label: string }) => {
      const user = await getCurrentUser();
      const uid = user?.id;
      if (!uid) {
        addGuestActivity(kind, label);
        return;
      }
      const { error } = await supabase.from("activities").insert({ user_id: uid, kind, label });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["activities"] }),
  });
}

export function countsFrom(
  activities: { kind: string }[] | undefined,
  friends = 0,
  diary = 0,
): Counts {
  const c: Counts = { friends, diary };
  for (const a of activities ?? []) {
    const k = a.kind as ActivityKind;
    c[k] = (c[k] ?? 0) + 1;
  }
  return c;
}

export function useSensors() {
  return useQuery({
    queryKey: ["sensors"],
    queryFn: () => getSensors(),
    refetchInterval: 30_000,
  });
}

export function fmtTime(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
