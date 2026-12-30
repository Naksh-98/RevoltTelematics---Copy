import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

type Search = PageProps<"/login">["searchParams"];

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <h1 className="text-headline-lg tracking-tight text-on-surface">Sign in to Revolt</h1>
      <p className="mt-1.5 mb-6 text-body-md text-on-surface-variant">Access your fleet telemetry, DBC logs, and device controls.</p>
      <Suspense fallback={<div className="h-56" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Form({ searchParams }: { searchParams: Search }) {
  const { next, expired } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : undefined} expired={expired !== undefined} />;
}
