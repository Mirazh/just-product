import Link from "next/link";
import { LogOut, Plus } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import { signOutAction } from "@/server/actions/auth";
import { cn } from "@/lib/utils";

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/dashboard"
          className="font-heading text-xl font-semibold tracking-tight"
        >
          {APP_NAME}
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/create"
            className={cn(buttonVariants(), "h-9 gap-1.5 px-3")}
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Создать</span>
          </Link>
          <form action={signOutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label="Выйти"
            >
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
