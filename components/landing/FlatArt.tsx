import type { ReactNode } from "react";

// The 2D pictures of the five landing sections, for phones and for devices that skip the 3D.
// Plain HTML and SVG in our own colours: nothing to download. All decorative, so hidden from
// screen readers. The "play-…" classes (globals.css) make parts move while you scroll.

// The RoleCraft document shape: rounded corners, top right corner folded over.
const PAGE = "M16 0 H200 L240 40 V304 Q240 320 224 320 H16 Q0 320 0 304 V16 Q0 0 16 0 Z";

// x, y, width of the lime marker behind each skill.
const CV_SKILLS = [
  { name: "Python", x: 24, y: 176, w: 62 },
  { name: "SQL", x: 94, y: 176, w: 44 },
  { name: "Power BI", x: 24, y: 204, w: 74 },
  { name: "Statistics", x: 106, y: 204, w: 78 },
] as const;

const JOB_SKILLS = [
  { name: "Python", y: 122, w: 60, line: 100, matched: true },
  { name: "SQL", y: 150, w: 42, line: 84, matched: true },
  { name: "Power BI", y: 178, w: 72, line: 106, matched: true },
  { name: "Statistics", y: 206, w: 76, line: 72, matched: true },
  { name: "Airflow", y: 234, w: 0, line: 90, matched: false },
] as const;

// 1 · Hero: the logo's document, standing on its own.
export function HeroArt() {
  return (
    <Frame>
      <Page className="absolute inset-0 m-auto h-[92%] rotate-6" fill="url(#art-page)" lightFold>
        <g clipPath="url(#art-clip)">
          <path d="M0 86 L240 220 V280 L0 146 Z" className="fill-lime" opacity="0.5" />
          <path d="M0 194 L240 320 H0 Z" className="fill-link" opacity="0.4" />
        </g>
        {/* The pen nib from brand/rolecraft-icon.svg, twice as big. */}
        <g transform="translate(120 250) scale(2) translate(-114 -200)">
          <path
            d="M114 136 C120 150 134 166 134 182 C134 196 128 206 126 220 H102 C100 206 94 196 94 182 C94 166 108 150 114 136 Z"
            className="fill-surface"
          />
          <path d="M114 142 V166" className="stroke-link" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="114" cy="171" r="5.2" className="fill-link" />
        </g>
      </Page>
    </Frame>
  );
}

// 2 · Paste: the CV and the job advert slide together.
export function PasteArt() {
  return (
    <Frame low>
      <div className="play-from-left absolute top-[6%] left-[2%] w-1/2">
        <CvPage className="w-full -rotate-6" />
      </div>
      <div className="play-from-right absolute top-[14%] right-[2%] w-1/2">
        <JobPage className="w-full rotate-6" />
      </div>
    </Frame>
  );
}

// 3 · Scan: a line sweeps down, marks the shared skills, and the tags pop out.
export function ScanArt() {
  return (
    <Frame low>
      <div className="absolute inset-x-0 top-[14%] flex justify-between">
        <CvPage className="w-[48.5%]" marked />
        <JobPage className="w-[48.5%]" marked />
      </div>
      <div className="play-scan absolute inset-x-[-4%] top-[12%] h-[66%]">
        <span className="absolute inset-x-0 bottom-0 h-10 border-b-[3px] border-emerald bg-lime/25" />
      </div>
      <Tag className="top-[2%] left-[2%] -rotate-6">Python</Tag>
      <Tag className="top-[4%] right-[6%] rotate-6">Power BI</Tag>
      <Tag className="bottom-[6%] left-[8%] rotate-3">Statistics</Tag>
      <Tag className="right-[4%] bottom-[2%] -rotate-3" missing>
        Airflow
      </Tag>
    </Frame>
  );
}

// 4 · Score: the ring fills to 92.
export function ScoreArt() {
  return (
    <Frame>
      <ScorePage className="absolute inset-0 m-auto h-[92%] -rotate-3" />
    </Frame>
  );
}

// 5 · Private: the same result with a lock that snaps shut.
export function LockArt() {
  return (
    <Frame>
      <ScorePage className="absolute inset-0 m-auto h-[86%] rotate-3" />
      <svg
        viewBox="0 0 100 120"
        className="absolute bottom-0 left-[7%] w-[23%] -rotate-6 overflow-visible drop-shadow-xl"
      >
        <path
          d="M28 58 V36 a22 22 0 0 1 44 0 V58"
          fill="none"
          strokeWidth="11"
          className="play-shackle stroke-line"
        />
        <rect x="8" y="50" width="84" height="64" rx="15" className="fill-lime" />
        <circle cx="50" cy="77" r="8" className="fill-night" />
        <rect x="47" y="78" width="6" height="18" rx="3" className="fill-night" />
      </svg>
    </Frame>
  );
}

// Gradients shared by all pictures. Rendered once, at the top of the page.
export function ArtDefs() {
  return (
    <svg aria-hidden className="absolute size-0">
      <defs>
        <linearGradient id="art-page" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-lime)" />
          <stop offset="0.5" stopColor="var(--color-emerald)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--color-link)" />
        </linearGradient>
        <linearGradient id="art-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-emerald)" />
          <stop offset="1" stopColor="var(--color-lime)" />
        </linearGradient>
        <radialGradient id="art-glow" cx="0.9" cy="0.05" r="0.9">
          <stop offset="0" stopColor="var(--color-lime)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--color-lime)" stopOpacity="0" />
        </radialGradient>
        <clipPath id="art-clip">
          <path d={PAGE} />
        </clipPath>
      </defs>
    </svg>
  );
}

// The box every picture sits in. "low" is for the wide pictures with two pages.
function Frame({ low = false, children }: { low?: boolean; children: ReactNode }) {
  return (
    <div
      aria-hidden
      className={`relative mx-auto w-full max-w-88 md:h-108 md:max-w-md ${low ? "h-70" : "h-84"}`}
    >
      {children}
    </div>
  );
}

type PageProps = { className: string; fill: string; lightFold?: boolean; children: ReactNode };

function Page({ className, fill, lightFold = false, children }: PageProps) {
  return (
    <svg viewBox="0 0 240 320" className={`overflow-visible drop-shadow-2xl ${className}`}>
      <path d={PAGE} fill={fill} />
      {children}
      <path
        d="M200 0 V30 Q200 40 210 40 H240 Z"
        className={lightFold ? "fill-tint" : "fill-lime"}
      />
    </svg>
  );
}

type SheetProps = { className: string; marked?: boolean };

function CvPage({ className, marked = false }: SheetProps) {
  return (
    <Page className={className} fill="var(--color-surface)">
      <circle cx="38" cy="42" r="15" fill="url(#art-page)" />
      <text x="62" y="40" className="fill-ink text-[16px] font-bold">
        Your CV
      </text>
      <text x="62" y="55" className="fill-ink-muted text-[11px] font-medium">
        Data analyst
      </text>
      <text x="24" y="92" className="fill-ink text-[12px] font-bold">
        Experience
      </text>
      <TextLine x={24} y={104} width={190} />
      <TextLine x={24} y={117} width={170} />
      <TextLine x={24} y={130} width={182} />
      <text x="24" y="166" className="fill-ink text-[12px] font-bold">
        Skills
      </text>
      {CV_SKILLS.map((skill) => (
        <g key={skill.name}>
          {marked && <Marker x={skill.x - 6} y={skill.y} width={skill.w} />}
          <text x={skill.x} y={skill.y + 14} className="fill-ink text-[12px] font-semibold">
            {skill.name}
          </text>
        </g>
      ))}
      <text x="24" y="250" className="fill-ink text-[12px] font-bold">
        Education
      </text>
      <TextLine x={24} y={262} width={160} />
      <TextLine x={24} y={275} width={186} />
    </Page>
  );
}

function JobPage({ className, marked = false }: SheetProps) {
  return (
    <Page className={className} fill="var(--color-tint)">
      <path d="M16 0 H200 L240 40 V76 H0 V16 Q0 0 16 0 Z" className="fill-night" />
      <text x="24" y="34" className="fill-lime text-[11px] font-semibold">
        Job description
      </text>
      <text x="24" y="56" className="fill-surface text-[17px] font-bold">
        Data analyst
      </text>
      <text x="24" y="108" className="fill-ink text-[12px] font-bold">
        What you&apos;ll need
      </text>
      {JOB_SKILLS.map((skill) => (
        <g key={skill.name}>
          {marked && skill.matched && <Marker x={18} y={skill.y} width={skill.w} />}
          <text x="24" y={skill.y + 14} className="fill-ink text-[12px] font-semibold">
            {skill.name}
          </text>
          <TextLine x={110} y={skill.y + 7} width={skill.line} />
        </g>
      ))}
    </Page>
  );
}

function ScorePage({ className }: { className: string }) {
  return (
    <Page className={className} fill="var(--color-night)">
      <path d={PAGE} fill="url(#art-glow)" />
      <circle cx="120" cy="132" r="72" fill="none" className="stroke-surface/15" strokeWidth="13" />
      {/* pathLength 100 makes one unit of the dash equal to one point of the score. */}
      <circle
        cx="120"
        cy="132"
        r="72"
        fill="none"
        stroke="url(#art-ring)"
        strokeWidth="13"
        strokeLinecap="round"
        pathLength="100"
        strokeDasharray="92 100"
        transform="rotate(-90 120 132)"
        className="play-ring"
      />
      <g textAnchor="middle" className="fill-surface">
        <text x="120" y="146" className="text-[52px] font-extrabold">
          92
        </text>
        <text x="120" y="166" className="text-[11px] font-medium">
          out of 100
        </text>
        <text x="120" y="250" className="text-[17px] font-bold">
          Data analyst
        </text>
        <text x="120" y="270" className="text-[11px] font-medium">
          4 skills matched, 1 missing
        </text>
        <text x="120" y="292" className="text-[11px] font-medium">
          Sample result
        </text>
      </g>
    </Page>
  );
}

// A grey bar that stands for a line of text.
function TextLine({ x, y, width }: { x: number; y: number; width: number }) {
  return <rect x={x} y={y} width={width} height="6" rx="3" className="fill-line" />;
}

function Marker({ x, y, width }: { x: number; y: number; width: number }) {
  return <rect x={x} y={y} width={width} height="20" rx="4" className="play-marker fill-lime/60" />;
}

type TagProps = { className: string; missing?: boolean; children: ReactNode };

function Tag({ className, missing = false, children }: TagProps) {
  const look = missing
    ? "border-dashed border-surface/50 bg-night text-surface"
    : "border-emerald bg-surface text-success";
  return (
    <span
      className={`play-pop absolute inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold shadow-card ${look} ${className}`}
    >
      <span>{missing ? "–" : "✓"}</span>
      {children}
    </span>
  );
}
