"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CopyLinkButton({
  url,
  label = "Скопировать ссылку",
  className,
  variant = "outline",
}: {
  url: string;
  label?: string;
  className?: string;
  variant?: "outline" | "secondary" | "default" | "ghost";
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Ссылка скопирована");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Не удалось скопировать");
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      onClick={copy}
      className={cn("gap-1.5", className)}
    >
      {copied ? (
        <Check className="size-4 text-emerald-600" />
      ) : (
        <Link2 className="size-4" />
      )}
      {label}
    </Button>
  );
}
