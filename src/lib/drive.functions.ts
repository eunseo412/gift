import { createServerFn } from "@tanstack/react-start";
import type { FarmPhoto } from "./drive.server";

export const getFarmPhotos = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ photos: FarmPhoto[]; error?: string }> => {
    try {
      const { listFarmPhotos } = await import("./drive.server");
      return { photos: await listFarmPhotos() };
    } catch (e) {
      console.error(e);
      return { photos: [], error: "사진을 불러오지 못했어요" };
    }
  },
);
