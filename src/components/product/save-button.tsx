"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

/** Decorative favourite toggle — no persistence (MVP). */
export function SaveButton() {
  const [saved, setSaved] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setSaved((s) => !s)}
      aria-label={saved ? "Убрать из избранного" : "В избранное"}
      aria-pressed={saved}
      className="rounded-full border border-stone-200 bg-white p-2 text-stone-700 shadow-sm transition hover:bg-stone-50"
    >
      <Heart
        className={cn(
          "size-4 transition",
          saved && "fill-rose-500 text-rose-500",
        )}
      />
    </button>
  );
}
