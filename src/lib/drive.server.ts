export const FARM_PHOTO_FOLDER_ID = "1TOsP2PQkXLLNbgdMa8IFCsWrlAk4GUfM";
const GATEWAY = "https://connector-gateway.lovable.dev/google_drive/drive/v3";

function headers() {
  const lov = process.env["LOVABLE_API_KEY"];
  const key = process.env["GOOGLE_DRIVE_API_KEY"];
  if (!lov || !key) throw new Error("Google Drive connection is not configured");
  return { Authorization: `Bearer ${lov}`, "X-Connection-Api-Key": key };
}

export type FarmPhoto = { id: string; name: string; createdTime: string };

export async function listFarmPhotos(limit = 12): Promise<FarmPhoto[]> {
  const q = encodeURIComponent(`'${FARM_PHOTO_FOLDER_ID}' in parents and trashed=false and mimeType contains 'image/'`);
  const url = `${GATEWAY}/files?q=${q}&orderBy=createdTime%20desc&pageSize=${limit}&fields=files(id,name,createdTime)&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const res = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Drive list failed [${res.status}]: ${await res.text()}`);
  const json = (await res.json()) as { files?: FarmPhoto[] };
  return json.files ?? [];
}

/** Streams a photo only if it lives in the farm photo folder. */
export async function fetchFarmPhoto(id: string): Promise<Response> {
  const meta = await fetch(`${GATEWAY}/files/${id}?fields=parents,mimeType&supportsAllDrives=true`, { headers: headers() });
  if (!meta.ok) {
    await meta.body?.cancel();
    return new Response("Not found", { status: 404 });
  }
  const m = (await meta.json()) as { parents?: string[]; mimeType?: string };
  if (!m.parents?.includes(FARM_PHOTO_FOLDER_ID) || !m.mimeType?.startsWith("image/")) {
    return new Response("Not found", { status: 404 });
  }
  const file = await fetch(`${GATEWAY}/files/${id}?alt=media&supportsAllDrives=true`, { headers: headers() });
  if (!file.ok) {
    await file.body?.cancel();
    return new Response("Not found", { status: 404 });
  }
  const bytes = await file.arrayBuffer();
  return new Response(bytes, {
    headers: { "content-type": m.mimeType, "cache-control": "public, max-age=86400" },
  });
}
