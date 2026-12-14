import { useSyncExternalStore } from "react";
import type { ActivityKind } from "./badges";

/** Signed-out visitors' farm actions for this visit only (not saved). */
export type GuestActivity = { id: string; kind: ActivityKind; label: string; created_at: string };

let items: GuestActivity[] = [];
const subs = new Set<() => void>();
const EMPTY: GuestActivity[] = [];

export function addGuestActivity(kind: ActivityKind, label: string) {
  items = [{ id: `${Date.now()}-${items.length}`, kind, label, created_at: new Date().toISOString() }, ...items];
  subs.forEach((s) => s());
}

export function useGuestActivities() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => items,
    () => EMPTY,
  );
}
