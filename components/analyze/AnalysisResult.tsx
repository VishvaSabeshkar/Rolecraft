import type { Ref } from "react";
import { Aurora } from "@/components/ui/Aurora";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { SkillChip } from "@/components/ui/SkillChip";
import type { AnalysisReport } from "@/lib/services/analysis";

type AnalysisResultProps = { analysis: AnalysisReport; headingRef?: Ref<HTMLHeadingElement> };

const TILE = "rounded-[28px] bg-soft shadow-card";

// Bento layout: a dark score tile, a tile per skill list, and a wide tips tile.
// AI text is shown as plain React text only (never as HTML), so nothing it says can run.
export function AnalysisResult({ analysis, headingRef }: AnalysisResultProps) {
  return (
    <section aria-labelledby="result-heading" className="grid gap-3 lg:grid-cols-3">
      <div className="relative isolate flex animate-rise flex-col items-center justify-center gap-5 overflow-hidden rounded-[28px] bg-night p-8 text-center text-surface shadow-raised motion-reduce:animate-none lg:row-span-2">
        <Aurora tone="dark" />
        <ScoreRing score={analysis.score} tone="dark" />
        <div className="flex flex-col gap-2">
          <h2
            id="result-heading"
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight focus:outline-none"
          >
            {analysis.jobTitle ?? "Your match"}
          </h2>
          <p className="text-balance text-surface/90">{scoreSummary(analysis.score)}</p>
        </div>
      </div>

      <SkillTile title="Matched skills" skills={analysis.matchedSkills} matched />
      <SkillTile title="Missing skills" skills={analysis.missingSkills} matched={false} />

      <div
        className={`${TILE} animate-rise p-6 [animation-delay:240ms] motion-reduce:animate-none sm:p-7 lg:col-span-3`}
      >
        <h3 className="mb-4 text-lg font-semibold">3 tips to tailor your CV</h3>
        <ol className="grid gap-3 md:grid-cols-3">
          {analysis.tips.map((tip, index) => (
            <li
              key={index}
              className="flex flex-col gap-3 rounded-[20px] border border-line bg-surface p-5"
            >
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-full bg-lime text-sm font-bold text-night"
              >
                {index + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SkillTile({
  title,
  skills,
  matched,
}: {
  title: string;
  skills: string[];
  matched: boolean;
}) {
  return (
    <div
      className={`${TILE} flex animate-rise flex-col gap-4 p-6 motion-reduce:animate-none sm:p-7 lg:col-span-2 ${matched ? "[animation-delay:80ms]" : "[animation-delay:160ms]"}`}
    >
      <h3 className="flex items-center gap-2 text-lg font-semibold">
        <span
          aria-hidden
          className={`size-2.5 rounded-full ${matched ? "bg-emerald" : "bg-ink-muted/40"}`}
        />
        {title}
        <span className="ml-auto rounded-full border border-line bg-surface px-2.5 py-0.5 text-sm font-semibold text-ink-muted">
          {skills.length}
        </span>
      </h3>
      {skills.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <SkillChip key={skill} skill={skill} matched={matched} index={index} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">None found.</p>
      )}
    </div>
  );
}

function scoreSummary(score: number): string {
  if (score >= 90) return "Excellent match. Your CV covers almost everything this job asks for.";
  if (score >= 70) return "Strong match. A few gaps to close.";
  if (score >= 40) return "Partial match. Some important requirements are missing.";
  return "Weak match. This CV and this job are far apart.";
}
