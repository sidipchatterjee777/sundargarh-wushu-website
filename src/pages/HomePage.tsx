import React from "react";
import type { FeaturedHeroCard } from "../components/HeroFeaturedCarousel";
import { PageErrorState, PageLoadingState } from "../components/PageAsyncState";
import { useAsyncData } from "../hooks/useAsyncData";
import { getAchievementStats, getHomeContent } from "../services/contentService";
import { HomeCommunitySection } from "./home/HomeCommunitySection";
import { HomeDisciplinesSection } from "./home/HomeDisciplinesSection";
import { HomeHeroSection } from "./home/HomeHeroSection";
import { HomeSpotlightSection } from "./home/HomeSpotlightSection";

export const HomePage: React.FC = () => {
  const { data, isLoading, error, retry } = useAsyncData(getHomeContent);

  if (isLoading && !data) {
    return <PageLoadingState label="Loading home highlights..." />;
  }
  if (error || !data) {
    return <PageErrorState message={error ?? "Unable to load home content."} onRetry={retry} />;
  }

  const {
    heroBanner,
    homeDisciplines,
    homeDisplaySettings,
    homeSections,
    achievementSpotlight,
    achievements,
    dojos,
    newsArticles,
    galleryAlbums,
    affiliations,
    corporatePartners,
    testimonials,
    events,
  } = data;

  const visibleAchievements = achievements.filter((item) => !item.isHidden);
  const visibleDojos = dojos.filter((dojo) => !dojo.isHidden);
  const visibleNews = newsArticles.filter((article) => !article.isHidden);
  const visibleAlbums = galleryAlbums.filter((album) => !album.isHidden);
  const visibleAffiliations = affiliations.filter((aff) => !aff.isHidden);
  const visiblePartners = corporatePartners.filter((partner) => !partner.isHidden);
  const visibleTestimonials = testimonials.filter((item) => !item.isHidden);

  const featuredAchievement =
    visibleAchievements.find((a) => a.id === achievementSpotlight.featuredAchievementId) ??
    visibleAchievements[0];
  const achievementStats = getAchievementStats(visibleAchievements);

  const spotlightDojos = visibleDojos.slice(0, Math.max(0, homeDisplaySettings.dojosCount));
  const latestNews = visibleNews.slice(0, Math.max(0, homeDisplaySettings.newsCount));
  const previewAlbums = visibleAlbums.slice(0, Math.max(0, homeDisplaySettings.galleryCount));
  const featuredTestimonials = visibleTestimonials.slice(
    0,
    Math.max(0, homeDisplaySettings.testimonialsCount),
  );

  const squadAlbum =
    visibleAlbums.find((album) => album.cover === heroBanner.galleryCardImage) ?? visibleAlbums[0];
  const featuredEvent =
    events.find((ev) => !ev.isHidden && ev.isFeatured) ?? events.find((ev) => !ev.isHidden);

  const featuredHeroCards: FeaturedHeroCard[] = [
    ...(previewAlbums.length > 0
      ? [
          {
            id: "gallery" as const,
            title: heroBanner.galleryCardLabel,
            kicker: squadAlbum
              ? `${squadAlbum.category} · ${previewAlbums.length} Albums`
              : `${previewAlbums.length} Albums`,
            subtitle: squadAlbum?.title,
            description: squadAlbum?.description ?? heroBanner.galleryCardAlt,
            meta: squadAlbum ? [squadAlbum.location, squadAlbum.year].filter(Boolean) : [],
            image: heroBanner.galleryCardImage,
            imageAlt: heroBanner.galleryCardAlt,
            imagePosition: "center" as const,
            to: "/gallery" as const,
            ctaLabel: heroBanner.galleryCardCtaLabel,
            ariaLabel: `${heroBanner.galleryCardLabel} (${previewAlbums.length} albums)`,
          },
        ]
      : []),
    {
      id: "events",
      title: heroBanner.eventsCardVenue,
      kicker: heroBanner.eventsCardKicker,
      subtitle: featuredEvent?.title,
      description: featuredEvent?.summary ?? heroBanner.eventsCardAlt,
      meta: featuredEvent
        ? [featuredEvent.date, featuredEvent.scheduleSummary].filter((item): item is string =>
            Boolean(item),
          )
        : [],
      image: heroBanner.eventsCardImage,
      imageAlt: heroBanner.eventsCardAlt,
      imagePosition: "center",
      to: "/events",
      ctaLabel: heroBanner.secondaryCtaLabel,
      ariaLabel: `${heroBanner.eventsCardKicker} — ${heroBanner.eventsCardVenue}`,
    },
    {
      id: "achievements",
      title: heroBanner.achievementsCardLabel,
      kicker: featuredAchievement
        ? `${featuredAchievement.athlete} · ${featuredAchievement.event}`
        : undefined,
      subtitle: featuredAchievement?.discipline,
      description: featuredAchievement?.details ?? heroBanner.achievementsCardAlt,
      meta: featuredAchievement
        ? [featuredAchievement.club, featuredAchievement.coach, featuredAchievement.year].filter(
            Boolean,
          )
        : [],
      image: heroBanner.achievementsCardImage,
      imageAlt: heroBanner.achievementsCardAlt,
      imagePosition: "top",
      to: "/achievements",
      ctaLabel: heroBanner.achievementsCardCtaLabel,
      ariaLabel: `${heroBanner.achievementsCardLabel} — ${heroBanner.achievementsCardAlt}`,
    },
  ];

  return (
    <div>
      <HomeHeroSection
        heroBanner={heroBanner}
        featuredHeroCards={featuredHeroCards}
        initialIndex={previewAlbums.length > 0 ? 1 : 0}
      />
      <HomeDisciplinesSection disciplines={homeDisciplines} />
      <HomeSpotlightSection
        spotlight={achievementSpotlight}
        copy={homeSections.spotlight}
        featuredAchievement={featuredAchievement}
        achievementStats={achievementStats}
        latestNews={latestNews}
      />
      <HomeCommunitySection
        copy={homeSections}
        totalDojosCount={visibleDojos.length}
        spotlightDojos={spotlightDojos}
        featuredTestimonials={featuredTestimonials}
        visibleAffiliations={visibleAffiliations}
        visiblePartners={visiblePartners}
      />
    </div>
  );
};
