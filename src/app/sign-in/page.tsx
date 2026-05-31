import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { SetupNotice } from "@/components/setup-notice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Вход" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}) {
  const { redirect, error } = await searchParams;
  return (
    <AuthShell>
      {isSupabaseConfigured ? (
        <AuthForm mode="sign-in" redirectTo={redirect} initialError={error} />
      ) : (
        <SetupNotice />
      )}
    </AuthShell>
  );
}
