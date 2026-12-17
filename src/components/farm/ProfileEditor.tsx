import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AVATAR_BUCKET, DEFAULT_AVATAR, PRESET_AVATARS, presetSrc, uploadPath } from "@/lib/avatars";
import { cn } from "@/lib/utils";

/** Image URL for a stored avatar value: bundled preset, or a signed URL for an uploaded photo. */
export function useAvatarSrc(value: string | null | undefined) {
  const path = uploadPath(value);
  const { data } = useQuery({
    queryKey: ["avatar-url", path],
    enabled: !!path,
    staleTime: 50 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrl(path!, 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
  if (path) return { src: data ?? null, photo: true };
  return { src: presetSrc(value), photo: false };
}

/** Center-crops a picked image to a 256px square JPEG so uploads stay small. */
async function toSquareJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), "image/jpeg", 0.85),
  );
}

type Me = { id: string; nickname: string; avatar: string | null };

export function ProfileEditor({ me, onClose }: { me: Me; onClose: () => void }) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [nickname, setNickname] = useState(me.nickname);
  const [choice, setChoice] = useState(me.avatar ?? DEFAULT_AVATAR);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const current = useAvatarSrc(me.avatar);
  const usingPhoto = photo !== null || uploadPath(choice) !== null;
  const photoSrc = photo?.url ?? (uploadPath(me.avatar) ? current.src : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("이미지 파일만 올릴 수 있어요");
      return;
    }
    try {
      const blob = await toSquareJpeg(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      toast.error("이 이미지는 열 수 없어요. 다른 사진을 골라 주세요");
    }
  };

  const save = useMutation({
    mutationFn: async () => {
      let avatar = choice;
      const oldPath = uploadPath(me.avatar);
      if (photo) {
        const path = `${me.id}/${Date.now()}.jpg`;
        const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(path, photo.blob, { contentType: "image/jpeg" });
        if (error) throw error;
        avatar = `upload:${path}`;
      }
      const { data, error } = await supabase
        .from("profiles")
        .update({ nickname: nickname.trim(), avatar })
        .eq("id", me.id)
        .select()
        .single();
      if (error) throw error;
      if (oldPath && uploadPath(avatar) !== oldPath) await supabase.storage.from(AVATAR_BUCKET).remove([oldPath]);
      return data;
    },
    onSuccess: (updated) => {
      qc.setQueryData(["profile", updated.id], updated);
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success("프로필을 수정했어요");
      onClose();
    },
    onError: () => toast.error("프로필을 저장하지 못했어요"),
  });

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/60 p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-editor-title"
        className="pixel-border max-h-full w-full max-w-[380px] space-y-4 overflow-y-auto bg-card p-4 text-card-foreground"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (nickname.trim()) save.mutate();
        }}
      >
        <h2 id="profile-editor-title" className="text-lg font-bold">프로필 편집</h2>

        <div className="space-y-2">
          <p className="text-sm font-bold">프로필 사진</p>
          <div className="grid grid-cols-3 gap-2">
            {PRESET_AVATARS.map((p) => {
              const selected = !usingPhoto && choice === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  aria-label={p.label}
                  aria-pressed={selected}
                  onClick={() => {
                    setPhoto(null);
                    setChoice(p.value);
                  }}
                  className={cn(
                    "pixel-press border-[3px] bg-secondary",
                    selected ? "border-primary outline-3 outline-foreground" : "border-foreground opacity-70",
                  )}
                >
                  <img src={p.src} alt="" width={256} height={256} className="pixelated aspect-square w-full object-cover" />
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3 border-t-2 border-dashed border-muted pt-3">
            <div
              className={cn(
                "h-14 w-14 shrink-0 border-[3px] bg-secondary",
                usingPhoto ? "border-primary outline-3 outline-foreground" : "border-foreground",
              )}
            >
              {photoSrc && <img src={photoSrc} alt="올린 프로필 사진" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="pixel-border-sm pixel-press bg-secondary px-3 py-1.5 text-xs font-bold"
              >
                내 사진 올리기
              </button>
              <p className="mt-1 text-[11px] font-bold text-muted-foreground">기기에 있는 사진을 골라요. 정사각형으로 잘려요.</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              aria-label="프로필 사진 파일"
              className="hidden"
              onChange={(e) => {
                void pickFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-bold">닉네임</span>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={20}
            placeholder="닉네임 (1~20자)"
            className="w-full border-2 border-foreground bg-background px-2.5 py-1.5 text-sm font-bold outline-hidden"
          />
        </label>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="pixel-border-sm pixel-press bg-secondary px-3 py-1.5 text-xs font-bold">
            취소
          </button>
          <button
            type="submit"
            disabled={save.isPending || !nickname.trim()}
            className="pixel-border-sm pixel-press bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50"
          >
            {save.isPending ? "저장 중…" : "저장"}
          </button>
        </div>
      </form>
    </div>
  );
}
