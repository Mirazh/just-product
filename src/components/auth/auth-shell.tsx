import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="font-heading text-xl font-semibold tracking-tight"
        >
          {APP_NAME}
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        {children}
      </main>
    </div>
  );
}
