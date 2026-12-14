// Keep public pages and guest actions available before an account backend is connected.
export function isSupabaseConfigured() {
  const serverEnv = typeof process !== "undefined" ? process.env : {};
  return Boolean(
    (import.meta.env["VITE_SUPABASE_URL"] || serverEnv["SUPABASE_URL"]) &&
      (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || serverEnv["SUPABASE_PUBLISHABLE_KEY"]),
  );
}
