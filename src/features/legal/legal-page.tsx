import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export function LegalPage({
  title,
  description,
  lastUpdated,
  sections,
}: {
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
}) {
  return (
    <main className="min-h-dvh bg-background px-5 py-10 sm:px-8 sm:py-16">
      <article className="dashboard-surface mx-auto max-w-3xl rounded-3xl p-6 sm:p-10">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16} /> Back to Grolyx
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[.18em] text-primary">GROLYX · LEGAL</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">{description}</p>
        <p className="mt-3 text-xs text-muted-foreground">Last updated: {lastUpdated}</p>

        <div className="mt-8 space-y-8">
          {sections.map((section, index) => (
            <section key={section.title} aria-labelledby={`legal-section-${index}`}>
              <h2 id={`legal-section-${index}`} className="text-lg font-semibold tracking-tight text-foreground">
                {section.title}
              </h2>
              {section.paragraphs?.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex} className="mt-3 text-sm leading-7 text-muted-foreground">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-9 border-t border-border pt-5">
          <p className="text-sm leading-6 text-muted-foreground">Questions about this page or your Grolyx account?</p>
          <a href="mailto:info.grolyx@gmail.com" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline">
            <Mail size={16} /> info.grolyx@gmail.com
          </a>
        </div>
      </article>
    </main>
  );
}
