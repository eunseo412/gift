<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Sensor data is read server-side from the Google Sheet CSV export (src/lib/sensors.ts parses by header name) — no device ingest endpoint; columns may change, so match headers, not positions.
- Diary photos are proxied through /api/farm-photo/$id, which only serves images whose parent is the farm folder — never expose arbitrary Drive files.
- Friend visibility is enforced by RLS (activities/diary_entries readable by owner or friends); friendships are created only via the add_friend() RPC, which inserts both directions.
- Profile SELECT policies must allow only the owner or their registered friends; keep code-based discovery inside add_friend() so signed-in users cannot enumerate strangers.
- Badges/challenges are computed client-side from activity counts in src/lib/badges.ts (tested in src/test/rules.test.ts); no badge table.
- Signed-out visitors' farm actions go to the in-memory guest store (src/lib/guest-store.ts) instead of the database; /diary shows only a sign-in prompt when signed out (its content is the signed-in user's own diary).
- The Drive photo proxy buffers each file (arrayBuffer) instead of streaming: streamed bodies stalled in the worker and exhausted outbound connections.
- Icons are hand-drawn pixel sprites in src/components/farm/PixelIcon.tsx (colors via --px-* tokens); never use emojis or lucide icons in app UI. Diary entries store an icon name; old emoji values map through diaryIcon().
- The live plant view (PlantStage) is built from src/assets/plant: plant-bg.jpg is the plant with every removable part already gone (cut stem top, shaded gap behind the old leaf); each part (ripe tomato, green fruits, suckers, growing tip, yellow leaf) is a PNG cut from the same illustration and placed by % in PARTS, so it lines up pixel-exact. Parts fall off when pruned with the matching tool (전정가위 → pick 적엽/곁순제거/적심/적과, or 수확) and stay gone until the page is reloaded; the removed set lives in a module-level Set so leaving the tab and coming back keeps it. The in-image tool bar, hint hand and HUD sun/hearts are also cut from that illustration — the one place raster art is used instead of PixelIcon.
- 남도 마켓 (/market): the 남도 과일 tab sells sample Jeonnam fruit listings from src/lib/fruits.ts (placeholders, not real Namdo Jangteo products — their info/photos need the seller's consent). Cart and orders live in memory (src/lib/cart-store.ts) and checkout only records a practice order: no payment provider is connected and card details are never collected. The 작물 구독 tab is the original crop subscription.
- profiles.avatar stores "preset:<n>" (bundled art in src/assets/avatars via src/lib/avatars.ts) or "upload:<path>" in the private avatars bucket under the owner's uid folder, shown through a signed URL — the bucket stays private, so never build public URLs.
- Session-dependent UI on SSR routes gates on useHydrated() before branching on signed-in vs signed-out — the server never has the session, and branching earlier causes hydration mismatches.
- Worm gifts are written only through the gift_worm() RPC and counted through worm_count(); worm_gifts has no INSERT policy, so friendship checks cannot be bypassed from the client.
- Farmer level is computed client-side in src/lib/level.ts from activity, diary and worm counts (tested in src/test/rules.test.ts); no level column.
