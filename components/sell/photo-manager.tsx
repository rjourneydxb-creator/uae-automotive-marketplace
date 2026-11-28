"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Star, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { publicImageUrl } from "@/lib/listings";

export type Photo = { id: string; storage_path: string; is_cover: boolean; sort_order: number };

const MAX_PHOTOS = 20;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Shrink large photos in the browser before upload (max 2000px, JPEG). */
async function prepare(file: File): Promise<Blob> {
  if (file.size < 1_500_000) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.85));
  } catch {
    return file;
  }
}

export function PhotoManager({ listingId, userId, initial, title }: { listingId: string; userId: string; initial: Photo[]; title: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState(() => [...initial].sort((a, b) => a.sort_order - b.sort_order));
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const supabase = createClient();
  const refresh = () => startTransition(() => router.refresh());

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = [...files].slice(0, MAX_PHOTOS - photos.length);
    if (list.length < files.length) setError(`You can add up to ${MAX_PHOTOS} photos.`);
    let next = [...photos];
    for (const [i, file] of list.entries()) {
      if (!TYPES.includes(file.type)) { setError("Use JPG, PNG or WebP photos."); continue; }
      if (file.size > 20_000_000) { setError("Each photo must be under 20 MB."); continue; }
      setBusy(`Uploading ${i + 1} of ${list.length}…`);
      const blob = await prepare(file);
      const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/${listingId}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("listing-photos").upload(path, blob, { contentType: blob.type || "image/jpeg", cacheControl: "31536000" });
      if (up.error) { setError("A photo failed to upload. Please try again."); continue; }
      const row = { listing_id: listingId, storage_path: path, sort_order: next.length, is_cover: next.length === 0, alt_text: `${title} photo ${next.length + 1}` };
      const { data, error: insErr } = await supabase.from("listing_images").insert(row).select("id, storage_path, is_cover, sort_order").single();
      if (insErr || !data) { await supabase.storage.from("listing-photos").remove([path]); setError("A photo failed to save. Please try again."); continue; }
      next = [...next, data];
      setPhotos(next);
    }
    setBusy(null);
    if (input.current) input.current.value = "";
    refresh();
  }

  async function remove(p: Photo) {
    setBusy("Removing…");
    await supabase.from("listing_images").delete().eq("id", p.id);
    await supabase.storage.from("listing-photos").remove([p.storage_path]);
    let rest = photos.filter((x) => x.id !== p.id);
    if (p.is_cover && rest[0]) {
      await supabase.from("listing_images").update({ is_cover: true }).eq("id", rest[0].id);
      rest = rest.map((x, i) => ({ ...x, is_cover: i === 0 }));
    }
    setPhotos(rest);
    setBusy(null);
    refresh();
  }

  async function makeCover(p: Photo) {
    setBusy("Updating…");
    const current = photos.find((x) => x.is_cover);
    if (current) await supabase.from("listing_images").update({ is_cover: false }).eq("id", current.id);
    await supabase.from("listing_images").update({ is_cover: true }).eq("id", p.id);
    setPhotos(photos.map((x) => ({ ...x, is_cover: x.id === p.id })));
    setBusy(null);
    refresh();
  }

  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= photos.length) return;
    const next = [...photos];
    [next[index], next[j]] = [next[j], next[index]];
    const renumbered = next.map((x, i) => ({ ...x, sort_order: i }));
    setPhotos(renumbered);
    await Promise.all([renumbered[index], renumbered[j]].map((x) => supabase.from("listing_images").update({ sort_order: x.sort_order }).eq("id", x.id)));
    refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input ref={input} type="file" accept={TYPES.join(",")} multiple hidden onChange={(e) => upload(e.target.files)} />
        <Button type="button" onClick={() => input.current?.click()} disabled={Boolean(busy) || photos.length >= MAX_PHOTOS}>
          <Upload className="size-4" aria-hidden />Add photos
        </Button>
        <p className="text-sm text-muted-foreground">{photos.length} of {MAX_PHOTOS}. Landscape photos in daylight work best. The star marks the main photo.</p>
      </div>
      {busy && <p role="status" className="text-sm">{busy}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {photos.length === 0 ? (
        <button type="button" onClick={() => input.current?.click()} className="flex aspect-[3/1] w-full items-center justify-center rounded-lg border-2 border-dashed text-muted-foreground hover:bg-muted">
          Click to add your first photo
        </button>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.id} className="overflow-hidden rounded-lg border">
              <div className="relative aspect-[4/3] bg-muted">
                <Image src={publicImageUrl(p.storage_path)} alt={`Photo ${i + 1}`} fill sizes="250px" className="object-cover" />
                {p.is_cover && <span className="absolute start-2 top-2 rounded bg-accent px-2 py-0.5 text-xs font-semibold text-white">Main photo</span>}
              </div>
              <div className="flex items-center justify-between gap-1 p-1.5">
                <div className="flex">
                  <IconButton label="Move earlier" onClick={() => move(i, -1)} disabled={i === 0 || Boolean(busy)}><ArrowLeft className="size-4" /></IconButton>
                  <IconButton label="Move later" onClick={() => move(i, 1)} disabled={i === photos.length - 1 || Boolean(busy)}><ArrowRight className="size-4" /></IconButton>
                </div>
                <div className="flex">
                  <IconButton label="Make main photo" onClick={() => makeCover(p)} disabled={p.is_cover || Boolean(busy)}><Star className={p.is_cover ? "size-4 fill-accent text-accent" : "size-4"} /></IconButton>
                  <IconButton label="Delete photo" onClick={() => remove(p)} disabled={Boolean(busy)}><Trash2 className="size-4" /></IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="rounded p-1.5 hover:bg-muted disabled:opacity-30">
      {children}
    </button>
  );
}
