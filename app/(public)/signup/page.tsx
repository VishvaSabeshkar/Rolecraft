import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/services/auth";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";

export const metadata: Metadata = {
  title: "Create an account | RoleCraft",
  robots: { index: false },
};

const linkClass = "font-medium text-link underline underline-offset-2";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <AuthCard
      title="Create an account"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className={linkClass}>
            Log in
          </Link>
        </>
      }
    >
      <AuthForm
        endpoint="/api/auth/signup"
        submitLabel="Create account"
        pendingLabel="Creating account…"
        fields={[
          { name: "name", label: "Name", autoComplete: "name", maxLength: 80, required: true },
          {
            name: "email",
            label: "Email",
            type: "email",
            autoComplete: "email",
            maxLength: 254,
            required: true,
          },
          {
            name: "password",
            label: "Password",
            type: "password",
            autoComplete: "new-password",
            minLength: PASSWORD_MIN_LENGTH,
            required: true,
            hint: `At least ${PASSWORD_MIN_LENGTH} characters.`,
          },
        ]}
      />
      <p className="text-sm text-ink-muted">
        There&apos;s no password recovery in this demo, so keep your password safe. See what we
        store in the{" "}
        <Link href="/privacy" prefetch={false} className={linkClass}>
          privacy notice
        </Link>
        .
      </p>
    </AuthCard>
  );
}
