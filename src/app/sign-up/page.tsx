import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { SetupNotice } from "@/components/setup-notice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Регистрация" };

export default function SignUpPage() {
  return (
    <AuthShell>
      {isSupabaseConfigured ? <AuthForm mode="sign-up" /> : <SetupNotice />}
    </AuthShell>
  );
}
