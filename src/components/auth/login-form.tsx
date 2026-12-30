"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { login } from "@/server-actions/auth";
import { authButton, authError, authInput, authLabel } from "./styles";

export function LoginForm({ next, expired }: { next?: string; expired: boolean }) {
  const [state, submit, pending] = useActionState(login, { email: "", remember: false });
  const [showPassword, setShowPassword] = useState(false);
  const error = state.error ?? (expired ? "Your session has ended. Sign in again." : undefined);

  return (
    <form action={submit} className="space-y-4">
      {error && (
        <p role="alert" className={authError}>
          {error}
        </p>
      )}
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="email" className={authLabel}>
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state.email} placeholder="name@company.com" className={authInput} />
      </div>
      <div>
        <label htmlFor="password" className={authLabel}>
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            className={`${authInput} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-on-surface-variant hover:text-primary"
          >
            <Icon name={showPassword ? "visibility_off" : "visibility"} className="text-[18px]" />
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-body-sm text-on-surface-variant">
          <input key={String(state.remember)} type="checkbox" name="remember" defaultChecked={state.remember} className="h-4 w-4 accent-primary" />
          Remember this device
        </label>
        <Link href="/forgot-password" className="text-label-md text-primary hover:text-primary-container">
          Forgot password?
        </Link>
      </div>
      <button type="submit" disabled={pending} className={authButton}>
        {pending && <Icon name="progress_activity" className="animate-spin text-[18px]" />}
        {pending ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
