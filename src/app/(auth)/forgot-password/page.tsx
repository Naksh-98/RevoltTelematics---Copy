import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { Icon } from "@/components/ui/icon";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-primary-fixed bg-primary-fixed/50 text-primary">
        <Icon name="lock_reset" className="text-[22px]" />
      </div>
      <h1 className="mb-1.5 text-headline-lg text-on-surface">Reset your password</h1>
      <p className="mb-6 text-body-md text-on-surface-variant">Enter your work email address and we will send you instructions to reset your password.</p>
      <ForgotPasswordForm />
      <div className="mt-6 border-t border-outline-variant/60 pt-5 text-center">
        <Link href="/login" className="inline-flex items-center gap-1.5 text-label-md text-primary hover:text-primary-container">
          <Icon name="arrow_back" className="text-[16px]" />
          Back to Sign In
        </Link>
      </div>
    </>
  );
}
