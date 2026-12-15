import React from "react";
import { HeroFeaturedCarousel, type FeaturedHeroCard } from "../../components/HeroFeaturedCarousel";
import { Icon } from "../../components/Icons";
import { SampleContentBanner } from "../../components/SampleContentBanner";
import { WebpImage } from "../../components/WebpImage";
import { Link } from "../../router";
import type { HeroBannerInfo } from "../../services/contentService";

interface HomeHeroSectionProps {
  heroBanner: HeroBannerInfo;
  featuredHeroCards: FeaturedHeroCard[];
  initialIndex: number;
}

export const HomeHeroSection: React.FC<HomeHeroSectionProps> = ({
  heroBanner,
  featuredHeroCards,
  initialIndex,
}) => (
  <>
    <section className="relative min-h-[700px] pt-36 pb-16 md:pt-44 md:pb-20 flex flex-col items-center justify-center overflow-hidden isolate">
      <WebpImage
        src={heroBanner.backgroundImage}
        alt={heroBanner.backgroundAlt}
        aria-hidden="true"
        priority
        className="absolute inset-0 h-full w-full object-cover object-center -z-30"
      />
      <div className="absolute inset-0 -z-20 sdwa-hero-backdrop-fade" />
      <div className="absolute inset-0 -z-10 pointer-events-none sdwa-hero-ambient-aura" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center text-center">
        <div className="section-kicker justify-center !text-[var(--gold)]">
          <span>{heroBanner.kicker}</span>
        </div>

        <h1 className="display-heading mt-5 text-5xl sm:text-6xl lg:text-7xl uppercase text-white tracking-[-0.045em] max-w-3xl">
          {heroBanner.titleLine1} <br />
          <em className="!text-[var(--gold)]">{heroBanner.titleAccent}</em>
        </h1>

        <p className="mt-4 max-w-xl text-sm sm:text-base text-[var(--hero-subtitle)] leading-relaxed">
          {heroBanner.subtitle}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to={heroBanner.primaryCtaPath} className="btn-primary">
            <span>{heroBanner.primaryCtaLabel}</span>
            <Icon name="arrow" size={18} />
          </Link>
          <Link
            to={heroBanner.secondaryCtaPath}
            className="btn-ghost !text-white !border-white/25 !bg-white/10 hover:!bg-white/20"
          >
            <span className="w-7 h-7 rounded-full border border-white/30 grid place-items-center">
              <Icon name="play" size={14} />
            </span>
            <span>{heroBanner.secondaryCtaLabel}</span>
          </Link>
        </div>

        <HeroFeaturedCarousel cards={featuredHeroCards} initialIndex={initialIndex} />
      </div>
    </section>

    <SampleContentBanner />
  </>
);
