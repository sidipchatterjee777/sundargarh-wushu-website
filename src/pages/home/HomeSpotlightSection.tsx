import React from "react";
import { Icon } from "../../components/Icons";
import { VerifyBadge } from "../../components/VerifyBadge";
import { WebpImage } from "../../components/WebpImage";
import { Link } from "../../router";
import type {
  AchievementRecord,
  AchievementSpotlightInfo,
  AchievementStats,
  HomeSectionsCopy,
  NewsArticle,
} from "../../services/contentService";

interface HomeSpotlightSectionProps {
  spotlight: AchievementSpotlightInfo;
  copy: HomeSectionsCopy["spotlight"];
  featuredAchievement?: AchievementRecord;
  achievementStats: AchievementStats;
  latestNews: NewsArticle[];
}

export const HomeSpotlightSection: React.FC<HomeSpotlightSectionProps> = ({
  spotlight,
  copy,
  featuredAchievement,
  achievementStats,
  latestNews,
}) => (
  <section className="py-16 md:py-24 sdwa-band-alt border-t border-[var(--line)]">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="section-kicker mb-3">
            <span>{copy.kicker}</span>
          </div>
          <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
            {copy.headingPrefix} <em>{copy.headingAccent}</em>
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/achievements" className="btn-ghost">
            <span>{copy.primaryCtaLabel}</span>
            <Icon name="trophy" size={18} />
          </Link>
          <Link to="/news" className="btn-mini">
            <span>{copy.secondaryCtaLabel}</span>
          </Link>
        </div>
      </div>

      {featuredAchievement && (
        <div className="sdwa-card p-4 sm:p-6 mb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl relative border border-[var(--line)]">
              <WebpImage
                src={spotlight.image}
                alt={spotlight.imageAlt}
                bleed
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div className="rounded-xl bg-[var(--gold)] text-[var(--on-gold)] px-4 py-2.5 shadow-lg">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider">
                    {spotlight.eventBadge}
                  </span>
                  <strong className="text-lg font-extrabold leading-tight">
                    {spotlight.medalBadge}
                  </strong>
                </div>
                <span className="rounded-full border border-white/25 bg-black/60 backdrop-blur px-3 py-1 text-xs font-bold text-white">
                  {spotlight.locationBadge}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5 lg:px-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/35 px-3 py-1 text-xs font-extrabold text-[var(--gold-text)] uppercase tracking-wider">
                {spotlight.kicker}
              </span>
              <span className="text-xs font-bold text-[var(--muted)]">
                {spotlight.clubLocation}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {featuredAchievement.athlete}: {spotlight.headlineSuffix}
            </h3>
            <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              {featuredAchievement.details} {spotlight.narrativeExtension}
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="sdwa-subcard p-3.5 text-center">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                  {copy.statNationalGamesLabel}
                </span>
                <strong className="mt-1 block text-2xl font-extrabold">
                  {achievementStats.nationalGamesSummary}
                </strong>
              </div>
              <div className="sdwa-subcard p-3.5 text-center">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                  {copy.statNationalsLabel}
                </span>
                <strong className="mt-1 block text-2xl font-extrabold">
                  {achievementStats.nationalsSummary}
                </strong>
              </div>
              <div className="sdwa-subcard p-3.5 text-center">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                  {copy.statStatePrefix} {achievementStats.stateYearRange}
                </span>
                <strong className="mt-1 block text-2xl font-extrabold">
                  {achievementStats.stateMedalsSummary}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {latestNews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {latestNews.map((item) => (
            <article key={item.id} className="sdwa-card p-4 flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl relative mb-4">
                <WebpImage
                  src={item.image}
                  alt={item.title}
                  bleed
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 rounded-full bg-black/70 border border-[var(--gold)]/40 px-3 py-1 text-[11px] font-bold text-[var(--gold)]">
                  {item.date}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                  {item.tag}
                </span>
                {!item.verified && <VerifyBadge />}
              </div>
              <h3 className="text-lg font-extrabold leading-snug mb-2">{item.title}</h3>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1">
                {item.excerpt}
              </p>
              <div className="mt-4 pt-3 border-t border-[var(--line)]">
                <Link to="/news" className="btn-mini w-full justify-between">
                  <span>{copy.newsCtaLabel}</span>
                  <Icon name="arrow" size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  </section>
);
