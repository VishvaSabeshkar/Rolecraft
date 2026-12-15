import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = {
  title: "Log in | RoleCraft",
  robots: { index: false },
};

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <AuthCard
      title="Log in"
      footer={
        <>
          New to RoleCraft?{" "}
          <Link href="/signup" className="font-medium text-link underline underline-offset-2">
            Create an account
          </Link>
        </>
      }
    >
      <AuthForm
        endpoint="/api/auth/login"
        submitLabel="Log in"
        pendingLabel="Logging in…"
        fields={[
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
            autoComplete: "current-password",
            required: true,
          },
        ]}
      />
    </AuthCard>
  );
}
