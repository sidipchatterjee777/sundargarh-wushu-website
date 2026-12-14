import React from "react";
import { HeroFeaturedCarousel, type FeaturedHeroCard } from "../components/HeroFeaturedCarousel";
import { Icon } from "../components/Icons";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { SampleContentBanner } from "../components/SampleContentBanner";
import { VerifyBadge } from "../components/VerifyBadge";
import { WebpImage } from "../components/WebpImage";
import { useAsyncData } from "../hooks/useAsyncData";
import { Link } from "../router";
import { getAchievementStats, getHomeContent } from "../services/contentService";

export const HomePage: React.FC = () => {
  const { data, isLoading, error, retry } = useAsyncData(getHomeContent);

  if (isLoading && !data) {
    return <PageLoadingState label="Loading home highlights..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load home content."} onRetry={retry} />;
  }

  const {
    heroBanner: HERO_BANNER,
    homeDisciplines: HOME_DISCIPLINES,
    homeDisplaySettings: HOME_DISPLAY_SETTINGS,
    achievementSpotlight: ACHIEVEMENT_SPOTLIGHT,
    achievements: ACHIEVEMENTS,
    dojos: DOJOS,
    newsArticles: NEWS_ARTICLES,
    galleryAlbums: GALLERY_ALBUMS,
    affiliations: AFFILIATIONS,
    corporatePartners: CORPORATE_PARTNERS,
    testimonials: TESTIMONIALS,
    events: EVENTS,
  } = data;

  const visibleAchievements = ACHIEVEMENTS.filter((item) => !item.isHidden);
  const visibleDojos = DOJOS.filter((dojo) => !dojo.isHidden);
  const visibleNews = NEWS_ARTICLES.filter((article) => !article.isHidden);
  const visibleAlbums = GALLERY_ALBUMS.filter((album) => !album.isHidden);
  const visibleAffiliations = AFFILIATIONS.filter((aff) => !aff.isHidden);
  const visiblePartners = CORPORATE_PARTNERS.filter((partner) => !partner.isHidden);
  const visibleTestimonials = TESTIMONIALS.filter((item) => !item.isHidden);

  const featuredAchievement =
    visibleAchievements.find((a) => a.id === ACHIEVEMENT_SPOTLIGHT.featuredAchievementId) ??
    visibleAchievements[0];
  const achievementStats = getAchievementStats(visibleAchievements);

  const spotlightDojos = visibleDojos.slice(0, Math.max(0, HOME_DISPLAY_SETTINGS.dojosCount));
  const latestNews = visibleNews.slice(0, Math.max(0, HOME_DISPLAY_SETTINGS.newsCount));
  const previewAlbums = visibleAlbums.slice(0, Math.max(0, HOME_DISPLAY_SETTINGS.galleryCount));
  const featuredTestimonials = visibleTestimonials.slice(
    0,
    Math.max(0, HOME_DISPLAY_SETTINGS.testimonialsCount),
  );

  const squadAlbum =
    visibleAlbums.find((album) => album.cover === HERO_BANNER.galleryCardImage) ?? visibleAlbums[0];
  const featuredEvent =
    EVENTS.find((ev) => !ev.isHidden && ev.isFeatured) ?? EVENTS.find((ev) => !ev.isHidden);

  const featuredHeroCards: FeaturedHeroCard[] = [
    ...(previewAlbums.length > 0
      ? [
          {
            id: "gallery" as const,
            title: HERO_BANNER.galleryCardLabel,
            kicker: squadAlbum
              ? `${squadAlbum.category} · ${previewAlbums.length} Albums`
              : `${previewAlbums.length} Albums`,
            subtitle: squadAlbum?.title,
            description: squadAlbum?.description ?? HERO_BANNER.galleryCardAlt,
            meta: squadAlbum ? [squadAlbum.location, squadAlbum.year].filter(Boolean) : [],
            image: HERO_BANNER.galleryCardImage,
            imageAlt: HERO_BANNER.galleryCardAlt,
            imagePosition: "center" as const,
            to: "/gallery" as const,
            ctaLabel: "Gallery",
            ariaLabel: `${HERO_BANNER.galleryCardLabel} (${previewAlbums.length} albums)`,
          },
        ]
      : []),
    {
      id: "events",
      title: HERO_BANNER.eventsCardVenue,
      kicker: HERO_BANNER.eventsCardKicker,
      subtitle: featuredEvent?.title,
      description: featuredEvent?.summary ?? HERO_BANNER.eventsCardAlt,
      meta: featuredEvent
        ? [featuredEvent.date, featuredEvent.scheduleSummary].filter((item): item is string =>
            Boolean(item),
          )
        : [],
      image: HERO_BANNER.eventsCardImage,
      imageAlt: HERO_BANNER.eventsCardAlt,
      imagePosition: "center",
      to: "/events",
      ctaLabel: HERO_BANNER.secondaryCtaLabel,
      ariaLabel: `${HERO_BANNER.eventsCardKicker} — ${HERO_BANNER.eventsCardVenue}`,
    },
    {
      id: "achievements",
      title: HERO_BANNER.achievementsCardLabel,
      kicker: featuredAchievement
        ? `${featuredAchievement.athlete} · ${featuredAchievement.event}`
        : undefined,
      subtitle: featuredAchievement?.discipline,
      description: featuredAchievement?.details ?? HERO_BANNER.achievementsCardAlt,
      meta: featuredAchievement
        ? [featuredAchievement.club, featuredAchievement.coach, featuredAchievement.year].filter(
            Boolean,
          )
        : [],
      image: HERO_BANNER.achievementsCardImage,
      imageAlt: HERO_BANNER.achievementsCardAlt,
      imagePosition: "top",
      to: "/achievements",
      ctaLabel: "Full Roll of Honour",
      ariaLabel: `${HERO_BANNER.achievementsCardLabel} — ${HERO_BANNER.achievementsCardAlt}`,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[700px] pt-36 pb-16 md:pt-44 md:pb-20 flex flex-col items-center justify-center overflow-hidden isolate">
        <WebpImage
          src={HERO_BANNER.backgroundImage}
          alt={HERO_BANNER.backgroundAlt}
          aria-hidden="true"
          priority
          className="absolute inset-0 h-full w-full object-cover object-center -z-30"
        />
        <div
          className="absolute inset-0 -z-20"
          style={{
            background:
              "linear-gradient(180deg, rgba(3,10,24,0.46) 0%, rgba(5,18,39,0.62) 60%, #041126 100%)",
          }}
        />
        <div
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 16% 65%, rgba(38,112,225,0.34), transparent 32%), radial-gradient(circle at 58% 85%, rgba(145,21,75,0.3), transparent 28%), radial-gradient(circle at 91% 15%, rgba(255,189,39,0.22), transparent 26%)",
          }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
          <div className="section-kicker justify-center text-[#ffbf2f]">
            <span>{HERO_BANNER.kicker}</span>
          </div>

          <h1 className="display-heading mt-5 text-5xl sm:text-6xl lg:text-7xl uppercase text-white tracking-[-0.045em] max-w-3xl">
            {HERO_BANNER.titleLine1} <br />
            <em className="!text-[#ffbf2f]">{HERO_BANNER.titleAccent}</em>
          </h1>

          <p className="mt-4 max-w-xl text-sm sm:text-base text-[#dce4f0] leading-relaxed">
            {HERO_BANNER.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to={HERO_BANNER.primaryCtaPath} className="btn-primary">
              <span>{HERO_BANNER.primaryCtaLabel}</span>
              <Icon name="arrow" size={18} />
            </Link>
            <Link
              to={HERO_BANNER.secondaryCtaPath}
              className="btn-ghost !text-white !border-white/25 !bg-white/10 hover:!bg-white/20"
            >
              <span className="w-7 h-7 rounded-full border border-white/30 grid place-items-center">
                <Icon name="play" size={14} />
              </span>
              <span>{HERO_BANNER.secondaryCtaLabel}</span>
            </Link>
          </div>

          {/* 3D Rotating Hero Featured Carousel */}
          <HeroFeaturedCarousel
            cards={featuredHeroCards}
            initialIndex={previewAlbums.length > 0 ? 1 : 0}
          />
        </div>
      </section>

      <SampleContentBanner />

      {/* Taolu & Sanda Discipline Overview */}
      <section className="py-16 md:py-24 border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="section-kicker mb-3">
                <span>{HOME_DISCIPLINES.kicker}</span>
              </div>
              <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
                {HOME_DISCIPLINES.headingPrefix} <em>{HOME_DISCIPLINES.headingAccent}</em>
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--muted)] leading-relaxed">
              {HOME_DISCIPLINES.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {HOME_DISCIPLINES.cards.map((card) => (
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
                  <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {card.title}
                  </h3>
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

      {/* Achievement & News Spotlights */}
      <section className="py-16 md:py-24 sdwa-band-alt border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="section-kicker mb-3">
                <span>Podium Honours &amp; Updates</span>
              </div>
              <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
                Achievement &amp; <em>News Spotlights</em>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/achievements" className="btn-ghost">
                <span>Full Roll of Honour</span>
                <Icon name="trophy" size={18} />
              </Link>
              <Link to="/news" className="btn-mini">
                <span>All News &amp; Circulars</span>
              </Link>
            </div>
          </div>

          {/* Featured National Games Spotlight */}
          {featuredAchievement && (
            <div className="sdwa-card p-4 sm:p-6 mb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl relative border border-[var(--line)]">
                  <WebpImage
                    src={ACHIEVEMENT_SPOTLIGHT.image}
                    alt={ACHIEVEMENT_SPOTLIGHT.imageAlt}
                    bleed
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                    <div className="rounded-xl bg-[#ffbf2f] text-[#041126] px-4 py-2.5 shadow-lg">
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider">
                        {ACHIEVEMENT_SPOTLIGHT.eventBadge}
                      </span>
                      <strong className="text-lg font-extrabold leading-tight">
                        {ACHIEVEMENT_SPOTLIGHT.medalBadge}
                      </strong>
                    </div>
                    <span className="rounded-full border border-white/25 bg-black/60 backdrop-blur px-3 py-1 text-xs font-bold text-white">
                      {ACHIEVEMENT_SPOTLIGHT.locationBadge}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-5 lg:px-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/35 px-3 py-1 text-xs font-extrabold text-[var(--gold-text)] uppercase tracking-wider">
                    {ACHIEVEMENT_SPOTLIGHT.kicker}
                  </span>
                  <span className="text-xs font-bold text-[var(--muted)]">
                    {ACHIEVEMENT_SPOTLIGHT.clubLocation}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {featuredAchievement.athlete}: {ACHIEVEMENT_SPOTLIGHT.headlineSuffix}
                </h3>
                <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
                  {featuredAchievement.details} {ACHIEVEMENT_SPOTLIGHT.narrativeExtension}
                </p>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="sdwa-subcard p-3.5 text-center">
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                      National Games
                    </span>
                    <strong className="mt-1 block text-2xl font-extrabold">
                      {achievementStats.nationalGamesSummary}
                    </strong>
                  </div>
                  <div className="sdwa-subcard p-3.5 text-center">
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                      National Champs
                    </span>
                    <strong className="mt-1 block text-2xl font-extrabold">
                      {achievementStats.nationalsSummary}
                    </strong>
                  </div>
                  <div className="sdwa-subcard p-3.5 text-center">
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold-text)]">
                      State {achievementStats.stateYearRange}
                    </span>
                    <strong className="mt-1 block text-2xl font-extrabold">
                      {achievementStats.stateMedalsSummary}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Latest News Row */}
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
                    <span className="absolute bottom-3 left-3 rounded-full bg-black/70 border border-[#ffbf2f]/40 px-3 py-1 text-[11px] font-bold text-[#ffbf2f]">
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
                      <span>Read Full Notice</span>
                      <Icon name="arrow" size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dojo Quick-Links */}
      <section className="py-16 md:py-24 border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="section-kicker mb-3">
                <span>Train Across Sundargarh</span>
              </div>
              <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
                Dojo <em>Quick-Links</em>
              </h2>
            </div>
            <Link to="/dojos" className="btn-primary">
              <span>View All {visibleDojos.length} Dojos &amp; Block Hubs</span>
              <Icon name="arrow" size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {spotlightDojos.map((dojo) => (
              <article key={dojo.id} className="sdwa-card p-4 flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl relative mb-4 border border-[var(--gold)]/25">
                  <WebpImage
                    src={dojo.image}
                    alt={`${dojo.name} training centre`}
                    bleed
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 border border-white/20 px-3 py-1 text-[11px] font-bold text-white">
                    <Icon name="pin" size={13} />
                    {dojo.block} · {dojo.subArea}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold tracking-tight">{dojo.name}</h3>
                <p className="mt-1 text-xs font-bold text-[var(--gold-text)]">
                  {dojo.coach} · {dojo.coachCredential}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-[var(--muted)] leading-relaxed flex-1">
                  {dojo.description}
                </p>
                <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--muted)]">
                    {dojo.phone ? dojo.phone : "Contact details coming soon"}
                  </span>
                  <Link
                    to={`/dojos?block=${dojo.block}`}
                    className="btn-mini"
                    aria-label={`Explore ${dojo.name}`}
                  >
                    <span>Details</span>
                    <Icon name="arrow" size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Athlete, Parent & Coach Testimonials */}
      {featuredTestimonials.length > 0 && (
        <section className="py-16 md:py-24 sdwa-band-alt border-t border-[var(--line)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <div className="section-kicker mb-3">
                  <span>Voices From The Mat</span>
                </div>
                <h2 className="display-heading text-3xl sm:text-4xl lg:text-5xl">
                  Athlete &amp; Coach <em>Testimonials</em>
                </h2>
              </div>
              <Link to="/about" className="btn-ghost">
                <span>Meet SDWA Faculty</span>
                <Icon name="users" size={18} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featuredTestimonials.map((item) => (
                <article
                  key={item.id}
                  className="sdwa-card p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="icon-box-sm">
                        <Icon name="award" size={22} />
                      </div>
                      {item.verified ? (
                        <span className="verified-pill">
                          <Icon name="check" size={12} />
                          Confirmed
                        </span>
                      ) : (
                        <VerifyBadge />
                      )}
                    </div>
                    <p className="text-sm text-[var(--text-soft)] leading-relaxed italic">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[var(--line)]">
                    <strong className="block text-sm font-extrabold">{item.name}</strong>
                    <span className="block text-xs font-semibold text-[var(--gold-text)] mt-0.5">
                      {item.role}
                    </span>
                    <span className="block text-[11px] text-[var(--muted)] mt-0.5">
                      {item.affiliation}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Affiliation & Partner Strip */}
      <section className="py-16 md:py-24 border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="section-kicker justify-center mb-3">
              <span>Recognised Sporting Governance</span>
            </div>
            <h2 className="display-heading text-3xl sm:text-4xl">
              Recognised <em>Affiliations</em>
            </h2>
            <p className="mt-3 text-sm text-[var(--muted)]">
              {visiblePartners.length > 0
                ? "Operating within India's official Olympic and Wushu governance pyramid alongside Odisha's premier public-sector sports supporters."
                : "Operating within India's official Olympic and Wushu governance pyramid."}
            </p>
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-3 gap-5${
              visiblePartners.length > 0 ? " mb-10" : ""
            }`}
          >
            {visibleAffiliations.map((aff) => (
              <div key={aff.code} className="sdwa-card p-6 flex items-start gap-4">
                <div className="icon-box-md font-extrabold text-sm">{aff.code}</div>
                <div>
                  <h3 className="text-base font-extrabold">{aff.name}</h3>
                  <span className="block text-xs font-bold text-[var(--gold-text)] mt-0.5">
                    {aff.role}
                  </span>
                  <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">{aff.note}</p>
                </div>
              </div>
            ))}
          </div>

          {visiblePartners.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {visiblePartners.map((partner) => (
                <article key={partner.name} className="sdwa-card p-5 text-center flex flex-col">
                  <div className="aspect-[16/9] w-full rounded-xl bg-[#f8f8f6] p-4 flex items-center justify-center overflow-hidden border border-black/10 mb-4">
                    <WebpImage
                      src={partner.image}
                      alt={`${partner.name} logo`}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <h3 className="text-base font-extrabold">{partner.name}</h3>
                  <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed flex-1">
                    {partner.note}
                  </p>
                  <div className="mt-4">
                    <Link to="/contact" className="btn-mini w-full">
                      <span>Partnership Enquiry</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
