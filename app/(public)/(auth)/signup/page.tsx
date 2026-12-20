import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { FormHeader } from "@/components/auth/FormDecor";
import { getCurrentUser } from "@/lib/services/auth";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";

export const metadata: Metadata = {
  title: "Create an account | RoleCraft",
  robots: { index: false },
};

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <>
      <FormHeader
        title="Create your account"
        subtitle="Your experience. Every role. A better fit."
      />
      <AuthForm
        endpoint="/api/auth/signup"
        submitLabel="Create account"
        pendingLabel="Creating account…"
        fields={[
          {
            name: "name",
            label: "Name",
            icon: "user",
            autoComplete: "name",
            placeholder: "Your first name",
            maxLength: 80,
            required: true,
          },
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
            autoComplete: "new-password",
            minLength: PASSWORD_MIN_LENGTH,
            required: true,
            strength: true,
            hint: `At least ${PASSWORD_MIN_LENGTH} characters.`,
          },
        ]}
      />
      <p className="text-center text-xs text-ink-muted">
        No password recovery in this demo, so keep your password safe.
      </p>
    </>
  );
}
