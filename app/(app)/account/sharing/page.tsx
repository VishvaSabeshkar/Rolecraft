import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SettingsRow } from "@/components/account/SettingsRow";
import { buttonClass } from "@/components/ui/Button";
import { formatColomboDateTime } from "@/lib/format";
import { getCurrentUser } from "@/lib/services/auth";
import { listShareLinks } from "@/lib/services/share";

export const metadata: Metadata = { title: "Shared links | RoleCraft" };

// What someone opening a link sees, and what they never see.
const SEEN = [
  ["The match score and job title", true],
  ["Matched and missing skills, and the 3 tips", true],
  ["Your name, email or avatar", false],
  ["Your CV or the job description text", false],
] as const;

// Short facts about how links behave (icon path, title, one line).
const FACTS = [
  {
    icon: "M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z",
    title: "Hard to guess",
    text: "Each link carries a signed code, so nobody can make one up or change it.",
  },
  {
    icon: "M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.4 5.2A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.2 6.3C4.2 7.6 2.7 9.6 2 12c1 2.5 5 7 10 7 1.6 0 3.1-.4 4.4-1.1",
    title: "Hidden from search",
    text: "Search engines are told not to list shared pages. Only people you send it to see it.",
  },
  {
    icon: "M6 6l12 12M18 6 6 18",
    title: "Stop it any time",
    text: "Press Manage, then Stop sharing. The link stops working at once, for everyone.",
  },
] as const;

// Every live share link in one place (filtered by user_id in the query).
// "Manage" opens the analysis, where the link can be copied or stopped.
export default async function SharingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const links = await listShareLinks(user.id);

  return (
    <main className="flex flex-col gap-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Shared links</h1>
        <p className="text-ink-muted">
          Results you&apos;re sharing with a mentor, a friend or a recruiter.
        </p>
      </header>

      <div>
        <SettingsRow
          title={`Active links (${links.length})`}
          description="Open one to copy the link again or stop sharing it."
        >
          {links.length === 0 ? (
            <p className="text-ink-muted">
              Nothing is shared right now. Open a saved analysis in{" "}
              <Link href="/history" className="font-semibold text-success underline">
                History
              </Link>{" "}
              and press Create share link.
            </p>
          ) : (
            <ul className="divide-y divide-line/80">
              {links.map((link) => (
                <li
                  key={link.analysisId}
                  className="flex flex-wrap items-center gap-4 py-4 first:pt-0"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-night text-sm font-extrabold text-surface tabular-nums">
                    <span className="sr-only">Score </span>
                    {link.score}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold">
                      {link.jobTitle ?? "Untitled analysis"}
                    </span>
                    <span className="text-sm text-ink-muted">
                      Shared {formatColomboDateTime(link.createdAt)}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-emerald bg-surface px-3 py-1 text-xs font-semibold text-success">
                    <span aria-hidden className="size-1.5 rounded-full bg-emerald" />
                    Active
                  </span>
                  <Link href={`/history/${link.analysisId}`} className={buttonClass("secondary")}>
                    Manage
                    <span className="sr-only"> {link.jobTitle ?? "Untitled analysis"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SettingsRow>

        <SettingsRow
          title="What people see"
          description="A shared page shows the result only. It never shows who you are."
        >
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {SEEN.map(([text, shown]) => (
              <li key={text} className="flex items-center gap-3 text-sm">
                <span
                  aria-hidden
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${shown ? "bg-lime text-night" : "bg-well text-ink-muted"}`}
                >
                  {shown ? "✓" : "–"}
                </span>
                <span className={shown ? "" : "text-ink-muted"}>
                  {/* The icon shows it visually; these words say it to screen readers. */}
                  <span className="sr-only">{shown ? "Shown: " : "Never shown: "}</span>
                  {text}
                </span>
              </li>
            ))}
          </ul>
        </SettingsRow>

        <SettingsRow title="How links work" description="Safe to send, easy to take back.">
          <ul className="flex flex-col gap-5">
            {FACTS.map((fact) => (
              <li key={fact.title} className="flex items-start gap-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-well text-ink">
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className="size-4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={fact.icon} />
                  </svg>
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className="font-semibold">{fact.title}</h3>
                  <p className="text-sm text-pretty text-ink-muted">{fact.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </SettingsRow>
      </div>
    </main>
  );
}
