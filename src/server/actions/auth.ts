"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";

export type AuthState = { error?: string; message?: string };

function safeRedirectPath(input: FormDataEntryValue | null): string {
  const value = typeof input === "string" ? input : "";
  // Only allow internal paths to avoid open redirects.
  return value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/dashboard";
}

export async function signInAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте поля" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: "Неверный email или пароль" };
  }

  redirect(safeRedirectPath(formData.get("redirect")));
}

export async function signUpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    shopName: formData.get("shopName") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте поля" };
  }

  // emailRedirectTo MUST be an absolute URL — the `origin` header can be empty
  // in a Server Action, which would make it a relative path and Supabase rejects
  // it ("Invalid path specified in request URL"). Fall back to the site URL.
  const headerOrigin = (await headers()).get("origin");
  const base = (
    headerOrigin ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${base}/auth/callback` },
  });

  if (error) {
    return { error: error.message };
  }

  // If email confirmation is enabled, there's no session yet.
  if (!data.session) {
    return {
      message:
        "Мы отправили письмо для подтверждения. Проверьте почту, затем войдите.",
    };
  }

  // Logged in immediately — save the shop name onto the profile.
  if (parsed.data.shopName) {
    await supabase
      .from("profiles")
      .update({ shop_name: parsed.data.shopName })
      .eq("id", data.user!.id);
  }

  redirect("/dashboard");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
