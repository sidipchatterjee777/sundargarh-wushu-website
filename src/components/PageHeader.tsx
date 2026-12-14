import React from "react";
import { Link } from "../router";
import { Icon } from "./Icons";
import { SampleContentBanner } from "./SampleContentBanner";
import { WebpImage } from "./WebpImage";

interface PageHeaderProps {
  kicker: string;
  title: string;
  accentWord?: string;
  description: string;
  currentPage: string;
  backdropImage?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  kicker,
  title,
  accentWord,
  description,
  currentPage,
  backdropImage,
}) => {
  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-12 md:pt-44 md:pb-16 border-b border-[var(--line)] sdwa-band-alt">
        {backdropImage && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <WebpImage
              src={backdropImage}
              alt=""
              aria-hidden="true"
              priority
              className="h-full w-full object-cover opacity-25"
            />
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(180deg, transparent 0%, var(--ink) 100%)",
              }}
            />
          </div>
        )}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-2 text-xs font-bold text-[var(--muted)]"
          >
            <Link to="/" className="hover:text-[var(--gold-text)] transition-colors">
              Home
            </Link>
            <Icon name="chevronRight" size={14} />
            <span className="text-[var(--gold-text)]">{currentPage}</span>
          </nav>

          <div className="section-kicker mb-3">
            <span>{kicker}</span>
          </div>

          <h1 className="display-heading text-4xl sm:text-5xl lg:text-6xl text-[var(--text-main)] max-w-4xl">
            {title}
            {accentWord ? (
              <>
                {" "}
                <em>{accentWord}</em>
              </>
            ) : null}
          </h1>

          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[var(--muted)] leading-relaxed">
            {description}
          </p>
        </div>
      </section>
      <SampleContentBanner />
    </>
  );
};
