"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/errors";
import * as auth from "@/lib/api/services/auth";
import { SESSION_COOKIE } from "@/lib/api/session-cookie";
import { safePath } from "@/lib/safe-path";
import type { ForgotPasswordState, LoginState } from "@/types/auth";
import { toResult } from "./result";

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = text(form, "email").trim();
  const password = text(form, "password");
  const remember = form.get("remember") !== null;
  const fail = (error: string): LoginState => ({ error, email, remember });
  if (!email || !password) return fail("Enter your email and password.");

  const result = await toResult(async () => {
    try {
      return await auth.login({ email, password, remember });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return null;
      throw e;
    }
  });
  if (!result.ok) return fail(result.error);
  // Do not say which of the two was wrong.
  if (!result.data) return fail("Email or password is incorrect.");

  (await cookies()).set(SESSION_COOKIE, result.data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // Without "Remember this device" the cookie ends with the browser session.
    ...(remember ? { maxAge: result.data.expiresIn } : {}),
  });
  redirect(safePath(form.get("next")));
}

export async function logout() {
  try {
    await auth.logout();
  } catch {
    // Already logged by the API client. Sign out here even if the backend is down.
  }
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function requestPasswordReset(_: ForgotPasswordState, form: FormData): Promise<ForgotPasswordState> {
  const email = text(form, "email").trim();
  if (!email) return { error: "Enter your email." };
  const result = await toResult(async () => {
    try {
      await auth.requestPasswordReset(email);
    } catch (e) {
      // Never reveal whether an account exists.
      if (!(e instanceof ApiError && e.status === 404)) throw e;
    }
  });
  return result.ok ? { sentTo: email } : { error: result.error };
}
