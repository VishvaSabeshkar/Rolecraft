import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DeleteAccountForm } from "@/components/account/DeleteAccountForm";
import { DownloadDataButton } from "@/components/account/DownloadDataButton";
import { SettingsRow } from "@/components/account/SettingsRow";
import { getDataExport } from "@/lib/services/account";
import { getCurrentUser } from "@/lib/services/auth";

export const metadata: Metadata = { title: "Your data | RoleCraft" };

const STORED = [
  ["Your name, email and avatar emoji", true],
  ["A bcrypt hash of your password (never the password itself)", true],
  ["Each result: job title, score, skills and tips", true],
  ["Your CV and the job description text", false],
  ["Word files you upload (read in your browser only)", false],
] as const;

export default async function DataPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const data = await getDataExport(user);

  return (
    <main className="flex flex-col gap-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Your data</h1>
        <p className="text-ink-muted">
          What RoleCraft keeps, how to take it with you, and how to delete it.
        </p>
      </header>
      <div>
        <SettingsRow
          title="What we store"
          description="Results are deleted automatically after 12 months."
        >
          <ul className="flex flex-col gap-2.5">
            {STORED.map(([text, kept]) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span
                  aria-hidden
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${kept ? "bg-lime text-night" : "bg-well text-ink-muted"}`}
                >
                  {kept ? "✓" : "–"}
                </span>
                <span className={kept ? "" : "text-ink-muted"}>
                  {/* The icon shows it visually; these words say it to screen readers. */}
                  <span className="sr-only">{kept ? "Stored: " : "Never stored: "}</span>
                  {text}
                </span>
              </li>
            ))}
          </ul>
        </SettingsRow>
        <SettingsRow
          title="Download your data"
          description="Your profile, every saved result and your active share links, as one JSON file."
        >
          <DownloadDataButton data={data} />
        </SettingsRow>
        <SettingsRow
          tone="danger"
          title="Delete account"
          description="Deletes your account, every saved analysis and every share link. This can't be undone."
        >
          <DeleteAccountForm />
        </SettingsRow>
      </div>
    </main>
  );
}
