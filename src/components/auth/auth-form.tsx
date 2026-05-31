"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  signInAction,
  signUpAction,
  type AuthState,
} from "@/server/actions/auth";
import { GoogleAuthButton } from "./google-auth-button";

export function AuthForm({
  mode,
  redirectTo,
  initialError,
}: {
  mode: "sign-in" | "sign-up";
  redirectTo?: string;
  initialError?: string;
}) {
  const isSignUp = mode === "sign-up";
  const action = isSignUp ? signUpAction : signInAction;
  const initialState: AuthState = initialError ? { error: initialError } : {};
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <div className="w-full max-w-sm">
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          {isSignUp ? "Создайте аккаунт" : "С возвращением"}
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          {isSignUp
            ? "Пара минут — и можно создавать страницы товаров."
            : "Войдите, чтобы управлять страницами товаров."}
        </p>
      </div>

      <GoogleAuthButton redirectTo={redirectTo} />

      <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
        <span className="h-px flex-1 bg-stone-200" />
        или
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      <form action={formAction} className="space-y-4">
        {!isSignUp && redirectTo && (
          <input type="hidden" name="redirect" value={redirectTo} />
        )}

        {isSignUp && (
          <div className="space-y-1.5">
            <Label htmlFor="shopName">Название магазина</Label>
            <Input
              id="shopName"
              name="shopName"
              placeholder="Resin Time Studio"
              autoComplete="organization"
              className="h-11"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            autoComplete="email"
            className="h-11"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Пароль</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="Минимум 6 символов"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            className="h-11"
          />
        </div>

        {state.error && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {state.error}
          </p>
        )}
        {state.message && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {state.message}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full rounded-xl text-base"
        >
          {isPending && <Loader2 className="size-4 animate-spin" />}
          {isSignUp ? "Создать аккаунт" : "Войти"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        {isSignUp ? (
          <>
            Уже есть аккаунт?{" "}
            <Link href="/sign-in" className="font-medium text-stone-900 underline-offset-4 hover:underline">
              Войти
            </Link>
          </>
        ) : (
          <>
            Нет аккаунта?{" "}
            <Link href="/sign-up" className="font-medium text-stone-900 underline-offset-4 hover:underline">
              Создать
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
