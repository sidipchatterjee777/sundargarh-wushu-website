import React, { useState } from "react";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { PageHeader } from "../components/PageHeader";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link } from "../router";
import {
  getAchievementsContent,
  getAchievementStats,
  getMedalTallyByTier,
  type AchievementCategory,
  type AchievementRecord,
  type AchievementTier,
} from "../services/contentService";

const medalBadgeStyle = (medal: AchievementRecord["medal"]): string => {
  switch (medal) {
    case "Gold":
      return "sdwa-medal-gold";
    case "Silver":
      return "sdwa-medal-silver";
    case "Bronze":
      return "sdwa-medal-bronze";
    case "Pioneer":
      return "sdwa-medal-pioneer";
  }
};

export const AchievementsPage: React.FC = () => {
  const { data, isLoading, error, retry } = useAsyncData(getAchievementsContent);
  const [filter, setFilter] = useState<AchievementCategory>("All");
  const [tierFilter, setTierFilter] = useState<"All" | AchievementTier>("All");

  if (isLoading && !data) {
    return <PageLoadingState label="Loading roll of honour..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load achievements."} onRetry={retry} />;
  }

  const {
    backdropImage,
    pageCopy,
    achievementCategories: ACHIEVEMENT_CATEGORIES,
    achievementSpotlight: ACHIEVEMENT_SPOTLIGHT,
    achievements: ACHIEVEMENTS,
  } = data;

  const visibleAchievements = ACHIEVEMENTS.filter((item) => !item.isHidden);
  const stats = getAchievementStats(visibleAchievements);
  const tierTallies = getMedalTallyByTier(visibleAchievements);
  const featuredRecord =
    visibleAchievements.find((item) => item.id === ACHIEVEMENT_SPOTLIGHT.featuredAchievementId) ??
    visibleAchievements[0];

  const activeCategoryLabels = ACHIEVEMENT_CATEGORIES.filter(
    (cat) => !cat.isHidden && visibleAchievements.some((a) => a.category === cat.label),
  ).map((cat) => cat.label);

  const achievementFilters: AchievementCategory[] =
    visibleAchievements.length > 0 ? ["All", ...activeCategoryLabels] : [];

  const effectiveFilter: AchievementCategory = achievementFilters.includes(filter) ? filter : "All";

  const activeTiers = tierTallies.map((t) => t.tier);
  const effectiveTierFilter: "All" | AchievementTier =
    tierFilter === "All" || activeTiers.includes(tierFilter) ? tierFilter : "All";

  const filtered = visibleAchievements.filter((item) => {
    const matchesCategory = effectiveFilter === "All" || item.category === effectiveFilter;
    const matchesTier = effectiveTierFilter === "All" || item.tier === effectiveTierFilter;
    return matchesCategory && matchesTier;
  });

  return (
    <div>
      <PageHeader
        kicker={pageCopy.header.kicker}
        title={pageCopy.header.title}
        accentWord={pageCopy.header.accentWord}
        description={pageCopy.header.description}
        currentPage={pageCopy.header.currentPage}
        backdropImage={backdropImage}
      />

      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Summary Stats Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {featuredRecord && (
              <div className="lg:col-span-5 sdwa-card p-3 sm:p-4 flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl relative border border-[var(--line)]">
                  <WebpImage
                    src={featuredRecord.image}
                    alt={`${featuredRecord.athlete} · ${featuredRecord.discipline}`}
                    bleed
                    priority
                    className="h-full w-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[var(--gold)]">
                        {featuredRecord.event} · {featuredRecord.year}
                      </span>
                      <p className="text-sm font-extrabold text-white">
                        {featuredRecord.athlete} · {featuredRecord.discipline}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${medalBadgeStyle(
                        featuredRecord.medal,
                      )}`}
                    >
                      {featuredRecord.medal}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div
              className={`${
                featuredRecord ? "lg:col-span-7" : "lg:col-span-12"
              } sdwa-card p-6 sm:p-8 flex flex-col justify-between gap-6`}
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="icon-box-lg">
                    <Icon name="trophy" size={36} />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                      {ACHIEVEMENT_SPOTLIGHT.bannerKicker}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      {ACHIEVEMENT_SPOTLIGHT.bannerHeadline}
                    </h2>
                  </div>
                </div>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {ACHIEVEMENT_SPOTLIGHT.bannerSummary}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="sdwa-subcard p-4 text-center">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                    {pageCopy.stats.nationalGamesTitle}
                  </span>
                  <strong className="mt-1 block text-2xl font-extrabold">
                    {stats.nationalGamesCount}
                  </strong>
                  <span className="text-[11px] text-[var(--muted)]">
                    {stats.nationalGamesSublabel}
                  </span>
                </div>
                <div className="sdwa-subcard p-4 text-center">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                    {pageCopy.stats.nationalsTitle}
                  </span>
                  <strong className="mt-1 block text-2xl font-extrabold">
                    {stats.nationalsCount}
                  </strong>
                  <span className="text-[11px] text-[var(--muted)]">
                    {pageCopy.stats.nationalsSubtitle}
                  </span>
                </div>
                <div className="sdwa-subcard p-4 text-center">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                    {pageCopy.stats.stateTitle}
                  </span>
                  <strong className="mt-1 block text-2xl font-extrabold">
                    {stats.stateYearRange}
                  </strong>
                  <span className="text-[11px] text-[var(--muted)]">
                    {stats.stateCount}{" "}
                    {stats.stateCount === 1
                      ? pageCopy.stats.honourSingular
                      : pageCopy.stats.honourPlural}
                  </span>
                </div>
                <div className="sdwa-subcard p-4 text-center">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                    {pageCopy.stats.rollOfHonourTitle}
                  </span>
                  <strong className="mt-1 block text-2xl font-extrabold">{stats.totalCount}</strong>
                  <span className="text-[11px] text-[var(--muted)]">
                    {pageCopy.stats.rollOfHonourSubtitle}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Auto-Calculated Medal Tally by Tier (0-medal tiers auto-hide) */}
          {tierTallies.length > 0 && (
            <div className="sdwa-card p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--gold-text)]">
                    {pageCopy.tierTally.kicker}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
                    {pageCopy.tierTally.heading}
                  </h2>
                </div>
                {effectiveTierFilter !== "All" && (
                  <button
                    type="button"
                    onClick={() => setTierFilter("All")}
                    className="btn-mini self-start sm:self-auto"
                  >
                    <span>{pageCopy.tierTally.showAllLabel}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {tierTallies.map((tally) => {
                  const isSelected = effectiveTierFilter === tally.tier;
                  return (
                    <button
                      key={tally.tier}
                      type="button"
                      onClick={() =>
                        setTierFilter((prev) => (prev === tally.tier ? "All" : tally.tier))
                      }
                      aria-pressed={isSelected}
                      className={`sdwa-subcard p-4 text-left cursor-pointer transition-all ${
                        isSelected
                          ? "border-[var(--gold)] ring-2 ring-[var(--gold)]/30"
                          : "hover:border-[var(--gold)]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-sm font-extrabold">
                          {tally.tier} {pageCopy.tierTally.tierSuffix}
                        </span>
                        <span className="rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/35 px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--gold-text)]">
                          {tally.total}{" "}
                          {tally.total === 1
                            ? pageCopy.stats.honourSingular
                            : pageCopy.stats.honourPlural}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        <div className="rounded-lg bg-white/5 p-2">
                          <span className="block text-[10px] font-bold text-[var(--gold-text)]">
                            {pageCopy.tierTally.goldLabel}
                          </span>
                          <strong className="text-base font-extrabold">{tally.gold}</strong>
                        </div>
                        <div className="rounded-lg bg-white/5 p-2">
                          <span className="block text-[10px] font-bold text-[var(--medal-silver-text)]">
                            {pageCopy.tierTally.silverLabel}
                          </span>
                          <strong className="text-base font-extrabold">{tally.silver}</strong>
                        </div>
                        <div className="rounded-lg bg-white/5 p-2">
                          <span className="block text-[10px] font-bold text-[var(--medal-bronze-text)]">
                            {pageCopy.tierTally.bronzeLabel}
                          </span>
                          <strong className="text-base font-extrabold">{tally.bronze}</strong>
                        </div>
                        <div className="rounded-lg bg-white/5 p-2">
                          <span className="block text-[10px] font-bold text-[var(--medal-pioneer-text)]">
                            {pageCopy.tierTally.pioneerLabel}
                          </span>
                          <strong className="text-base font-extrabold">{tally.pioneer}</strong>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filterable Roll of Honour */}
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div
                className="flex items-center gap-2 overflow-x-auto pb-1"
                role="tablist"
                aria-label={pageCopy.rollFilter.ariaLabel}
              >
                {achievementFilters.map((cat) => {
                  const count =
                    cat === pageCopy.rollFilter.allTabLabel
                      ? visibleAchievements.length
                      : visibleAchievements.filter((a) => a.category === cat).length;
                  const active = effectiveFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(cat)}
                      className={`filter-pill${active ? " active" : ""}`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-bold text-[var(--muted)]">
                {pageCopy.rollFilter.showingPrefix} {filtered.length}{" "}
                {filtered.length === 1
                  ? pageCopy.stats.honourSingular.toLowerCase()
                  : pageCopy.stats.honourPlural.toLowerCase()}
                {effectiveTierFilter !== "All"
                  ? ` · ${effectiveTierFilter} ${pageCopy.rollFilter.tierSuffix}`
                  : ""}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="sdwa-card p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start"
                >
                  <div className="w-28 sm:w-32 aspect-square rounded-2xl overflow-hidden border border-[var(--gold)]/30 shrink-0 relative">
                    <WebpImage
                      src={item.image}
                      alt={item.athlete}
                      bleed
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                        {item.tier} · {item.category} · {item.year}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${medalBadgeStyle(
                          item.medal,
                        )}`}
                      >
                        {item.medal}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-extrabold tracking-tight">{item.athlete}</h3>
                      <p className="text-xs sm:text-sm font-bold text-[var(--text-main)] mt-0.5">
                        {item.event}
                      </p>
                      <p className="text-xs font-bold text-[var(--gold-text)] mt-0.5">
                        {item.discipline}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                      {item.details}
                    </p>

                    <div className="pt-2 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                      <span>{item.centre}</span>
                      <span className="font-bold text-[var(--text-main)]">{item.coach}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* CTA Strip */}
          <div className="sdwa-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-extrabold">{pageCopy.cta.heading}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{pageCopy.cta.description}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/events" className="btn-primary">
                <span>{pageCopy.cta.primaryLabel}</span>
                <Icon name="arrow" size={16} />
              </Link>
              <Link to="/dojos" className="btn-ghost">
                <span>{pageCopy.cta.secondaryLabel}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
