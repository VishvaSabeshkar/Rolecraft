import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow: ReactNode;
  title: ReactNode;
  description: string;
  photo: StaticImageData;
  // Shown instead of the photo when given (e.g. the score trend on History).
  aside?: ReactNode;
  // A small strip under the text (usage meter, history stats).
  meta?: ReactNode;
  // true for the photo that is the biggest thing on screen when the page opens.
  priority?: boolean;
};

// The big header at the top of each private page: a small pill, a large tightly set headline,
// a calm intro line and a strip of facts on the left; a photo with a ragged brush edge on the right.
// The text rises in line by line and the photo fades in (both off with reduced motion).
export function PageHero({
  eyebrow,
  title,
  description,
  photo,
  aside,
  meta,
  priority,
}: PageHeroProps) {
  return (
    // Open layout: no card around it, the text and photo sit on the page itself.
    <section className="grid items-center gap-8 pt-4 md:grid-cols-[1.05fr_1fr] md:pt-8">
      <div className="flex flex-col items-start gap-5">
        <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-muted shadow-card motion-reduce:animate-none">
          <span aria-hidden className="size-2 rounded-full bg-brand-gradient" />
          {eyebrow}
        </p>
        <h1 className="animate-rise text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance [animation-delay:80ms] motion-reduce:animate-none sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="max-w-lg animate-rise text-pretty text-ink-muted [animation-delay:160ms] motion-reduce:animate-none sm:text-lg">
          {description}
        </p>
        {meta && (
          <div className="animate-rise [animation-delay:240ms] motion-reduce:animate-none">
            {meta}
          </div>
        )}
      </div>
      {aside ?? (
        /* Decorative photo: alt="" inside aria-hidden (design-system §7). */
        <div
          aria-hidden
          className="relative h-60 animate-fade-in mask-brush motion-reduce:animate-none sm:h-72 md:h-full md:min-h-96"
        >
          <Image
            src={photo}
            alt=""
            fill
            placeholder="blur"
            priority={priority}
            sizes="(min-width: 1120px) 540px, (min-width: 768px) 48vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
    </section>
  );
}

// A soft lime marker stroke behind a few words of a headline. The words stay ink-coloured
// (lime is never a text colour on light backgrounds); only the stroke behind them is lime.
export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative isolate whitespace-nowrap">
      <span
        aria-hidden
        className="absolute inset-x-[-0.12em] bottom-[0.06em] -z-10 h-[0.42em] -rotate-1 rounded-full bg-lime/70"
      />
      {children}
    </span>
  );
}

// Highlight for a title the user typed (e.g. a job title): the marker goes behind the last
// word only, so long titles can still wrap.
export function MarkedTitle({ text }: { text: string }) {
  const split = text.lastIndexOf(" ");
  if (split === -1) return <Highlight>{text}</Highlight>;
  return (
    <>
      {text.slice(0, split + 1)}
      <Highlight>{text.slice(split + 1)}</Highlight>
    </>
  );
}
