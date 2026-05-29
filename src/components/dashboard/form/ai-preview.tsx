import { CheckCircle2, Sparkles } from "lucide-react";
import type { AiCopy } from "@/types/product";

/** Compact read-only preview of the generated copy shown inside the form. */
export function AiPreview({ copy }: { copy: AiCopy }) {
  return (
    <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-sm">
      <div className="flex items-center gap-2 font-medium text-amber-900">
        <Sparkles className="size-4" />
        Сгенерированный текст
      </div>

      {copy.description && (
        <p className="leading-relaxed text-stone-700">{copy.description}</p>
      )}

      {copy.reasons.length > 0 && (
        <ul className="space-y-1.5">
          {copy.reasons.map((reason) => (
            <li key={reason} className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-700" />
              <span className="text-stone-700">{reason}</span>
            </li>
          ))}
        </ul>
      )}

      {copy.perfectFor && (
        <p className="text-stone-700">
          <span className="font-medium">Кому подойдёт: </span>
          {copy.perfectFor}
        </p>
      )}

      {copy.faq.length > 0 && (
        <p className="text-stone-500">
          Вопросов в FAQ: {copy.faq.length}
        </p>
      )}

      {copy.ctaText && (
        <p className="text-stone-500 italic">«{copy.ctaText}»</p>
      )}
    </div>
  );
}
