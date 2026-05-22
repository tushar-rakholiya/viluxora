import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";

type Props = {
  title: string;
  content: string;
};

export function storefrontLegalMetadata(title: string): Metadata {
  return { title };
}

/** Line looks like Glossora-style section title: ALL CAPS, short-ish, letters present. */
function isSectionHeadingLine(line: string): boolean {
  const s = line.trim();
  if (s.length < 5 || s.length > 140) return false;
  if (!/[A-Z]/.test(s)) return false;
  if (/[a-z]/.test(s)) return false;
  const wordCount = s.split(/\s+/).filter(Boolean).length;
  if (wordCount > 18) return false;
  return true;
}

const bodyClass =
  "font-[family-name:var(--font-roboto)] text-[15px] font-normal leading-[1.8] text-black sm:text-base md:text-[17px] md:leading-[1.82]";

function LegalArticleBody({ content }: { content: string }) {
  const blocks = content.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className="mt-10 text-left">
      {blocks.map((block, idx) => {
        const lines = block.split("\n");
        const firstHeadMargin = idx === 0 ? "mt-6" : "mt-12";

        /* ONE ALL-CAPS LINE + following lines → heading + narrative */
        if (lines.length >= 2 && isSectionHeadingLine(lines[0])) {
          const head = lines[0].trim();
          const bodyText = lines.slice(1).join("\n").trim();

          return (
            <Fragment key={`b-${idx}`}>
              <h2
                className={`font-[family-name:var(--font-roboto)] text-[13px] font-bold uppercase tracking-[0.14em] text-black sm:text-sm ${firstHeadMargin}`}
              >
                {head}
              </h2>
              {bodyText ? <p className={`mt-3 whitespace-pre-line sm:mt-4 ${bodyClass}`}>{bodyText}</p> : null}
            </Fragment>
          );
        }

        /* Sole ALL-CAPS line → section heading only */
        if (lines.length === 1 && isSectionHeadingLine(lines[0])) {
          return (
            <h2
              key={`b-${idx}`}
              className={`font-[family-name:var(--font-roboto)] text-[13px] font-bold uppercase tracking-[0.14em] text-black sm:text-sm ${firstHeadMargin}`}
            >
              {lines[0].trim()}
            </h2>
          );
        }

        /* Normal paragraph block */
        return (
          <p key={`b-${idx}`} className={`mb-6 whitespace-pre-line last:mb-0 ${bodyClass}`}>
            {block}
          </p>
        );
      })}
    </div>
  );
}

/**
 * Legal layout — centered breadcrumb, left display title; body uses nearly full viewport width with thin
 * gutters (reference: Glossora-style full-width policy pages). ALL-CAPS standalone lines → h2.
 */
export function StorefrontLegalPage({ title, content }: Props) {
  return (
    <div
      className="vx-storefront-shell w-full bg-white pb-20 pt-10 sm:pb-28 sm:pt-12 md:min-h-[calc(100dvh-10rem)]"
      data-skip-auto-reveal
    >
      <div className="mx-auto w-full max-w-none px-3 sm:px-4 lg:px-5 xl:px-6 2xl:px-8">
        <header>
          <nav aria-label="Breadcrumb" className="flex justify-center">
            <ol className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#111111]">
              <li>
                <Link
                  href="/"
                  className="transition hover:text-[#FF3E6C] hover:underline underline-offset-4"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden className="text-[#111111]/35">
                ›
              </li>
              <li className="text-[#111111]/80" aria-current="page">
                {title}
              </li>
            </ol>
          </nav>
          <h1 className="mt-8 text-left font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
            {title}
          </h1>
        </header>

        <LegalArticleBody content={content} />
      </div>
    </div>
  );
}
