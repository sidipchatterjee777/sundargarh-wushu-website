import React from "react";
import { Icon } from "../../components/Icons";
import { Link } from "../../router";
import type { HomeDisciplinesOverview } from "../../services/contentService";

export const HomeDisciplinesSection: React.FC<{ disciplines: HomeDisciplinesOverview }> = ({
  disciplines,
}) => (
  <section className="py-16 md:py-24 border-t border-[var(--line)]">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="section-kicker mb-3">
            <span>{disciplines.kicker}</span>
          </div>
          <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
            {disciplines.headingPrefix} <em>{disciplines.headingAccent}</em>
          </h2>
        </div>
        <p className="max-w-md text-sm text-[var(--muted)] leading-relaxed">{disciplines.intro}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {disciplines.cards.map((card) => (
          <article
            key={card.id}
            className="sdwa-card relative overflow-hidden p-8 sm:p-10 flex flex-col justify-between min-h-[340px]"
            style={
              card.id === "sanda"
                ? {
                    background:
                      "linear-gradient(145deg, rgba(157, 24, 63, 0.24), rgba(255, 255, 255, 0.03))",
                  }
                : undefined
            }
          >
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute right-6 top-2 font-serif text-[180px] sm:text-[220px] leading-none opacity-[0.05] -rotate-6"
            >
              {card.watermark}
            </span>
            {card.id === "sanda" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-14 w-64 h-64 rounded-full border border-[var(--gold)]/20 shadow-[0_0_0_36px_rgba(255,191,47,0.04)]"
              />
            )}
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="icon-box-md">
                  <Icon name={card.icon} size={30} />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--gold-text)]">
                  {card.indexLabel}
                </span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{card.title}</h3>
              <p className="mt-3 text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-lg">
                {card.description}
              </p>
            </div>
            <div className="relative z-10 mt-8 flex flex-wrap items-center gap-4">
              <Link to={card.primaryCtaTo} className="btn-primary">
                <span>{card.primaryCtaLabel}</span>
                <Icon name="arrow" size={16} />
              </Link>
              <Link to={card.secondaryCtaTo} className="btn-mini">
                <span>{card.secondaryCtaLabel}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);
