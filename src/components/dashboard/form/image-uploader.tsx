"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { MAX_IMAGES, PRODUCT_IMAGES_BUCKET } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export function ImageUploader({
  userId,
  value,
  onChange,
}: {
  userId: string;
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    const remaining = MAX_IMAGES - value.length;
    if (remaining <= 0) {
      toast.error(`Можно добавить не больше ${MAX_IMAGES} фото`);
      return;
    }

    const toUpload = files.slice(0, remaining);
    if (files.length > remaining) {
      toast.message(`Добавлены только первые ${remaining} фото`);
    }

    setUploading(true);
    const supabase = createClient();
    const uploaded: string[] = [];

    for (const file of toUpload) {
      if (!file.type.startsWith("image/")) {
        toast.error(`«${file.name}» — это не изображение`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`«${file.name}» больше 5 МБ`);
        continue;
      }

      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;

      const { error } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false });

      if (error) {
        console.error("[upload]", error);
        toast.error(`Не удалось загрузить «${file.name}»`);
        continue;
      }

      const { data } = supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }

    if (uploaded.length > 0) onChange([...value, ...uploaded]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  const canAddMore = value.length < MAX_IMAGES;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((url, i) => (
          <div
            key={url}
            className="group relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
          >
            <img src={url} alt={`Фото ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute left-1.5 top-1.5 rounded-full bg-stone-900/80 px-2 py-0.5 text-[10px] font-medium text-white">
                Обложка
              </span>
            )}
            <button
              type="button"
              onClick={() => removeAt(i)}
              aria-label="Удалить фото"
              className="absolute right-1.5 top-1.5 rounded-full bg-stone-900/70 p-1 text-white opacity-0 transition group-hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}

        {canAddMore && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={cn(
              "flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-stone-300 text-stone-500 transition hover:border-amber-400 hover:text-amber-700",
              uploading && "pointer-events-none opacity-60",
            )}
          >
            {uploading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImagePlus className="size-5" />
            )}
            <span className="text-xs">Добавить</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="mt-2 text-xs text-stone-500">
        От 1 до {MAX_IMAGES} фото, до 5 МБ каждое. Первое фото — обложка.
      </p>
    </div>
  );
}
