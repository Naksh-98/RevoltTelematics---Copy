"use client";

import { useActionState } from "react";
import { Icon } from "@/components/ui/icon";
import { requestPasswordReset } from "@/server-actions/auth";
import { authButton, authError, authInput, authLabel } from "./styles";

export function ForgotPasswordForm() {
  const [state, submit, pending] = useActionState(requestPasswordReset, {});

  return (
    <>
      <form action={submit} className="space-y-5">
        <div>
          <label htmlFor="email" className={authLabel}>
            Work Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="name@company.com" className={authInput} />
        </div>
        <button type="submit" disabled={pending} className={authButton}>
          {pending ? "Sending..." : "Send Reset Instructions"}
        </button>
      </form>
      <div aria-live="polite">
        {state.sentTo && (
          <div className="mt-4 flex items-start gap-2.5 rounded border border-secondary/30 bg-secondary-container/35 p-3 text-on-secondary-container">
            <Icon name="check_circle" className="mt-0.5 shrink-0 text-[18px]" />
            <p className="min-w-0 text-body-sm break-words">
              If an account matches <span className="font-mono font-medium">{state.sentTo}</span>, password reset instructions have been sent.
            </p>
          </div>
        )}
        {state.error && <p className={`mt-4 ${authError}`}>{state.error}</p>}
      </div>
    </>
  );
}
