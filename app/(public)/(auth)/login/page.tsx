import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { FormHeader, TrustNote } from "@/components/auth/FormDecor";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = {
  title: "Log in | RoleCraft",
  robots: { index: false },
};

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <FormHeader title="Log in" subtitle="Welcome back. Log in to check your next role." />
      <AuthForm
        endpoint="/api/auth/login"
        submitLabel="Log in"
        pendingLabel="Logging in…"
        fields={[
          {
            name: "email",
            label: "Email",
            type: "email",
            icon: "mail",
            autoComplete: "username",
            placeholder: "you@example.com",
            maxLength: 254,
            required: true,
          },
          {
            name: "password",
            label: "Password",
            type: "password",
            icon: "lock",
            autoComplete: "current-password",
            required: true,
          },
        ]}
      />
      <TrustNote />
    </>
  );
}
