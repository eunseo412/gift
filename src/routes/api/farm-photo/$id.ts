import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/farm-photo/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[A-Za-z0-9_-]{10,100}$/.test(params.id)) return new Response("Bad id", { status: 400 });
        const { fetchFarmPhoto } = await import("@/lib/drive.server");
        return fetchFarmPhoto(params.id);
      },
    },
  },
});
