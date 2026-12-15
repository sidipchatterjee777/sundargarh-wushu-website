import type { IconName } from "../components/Icons";
import type { AppRoute } from "../router";

export interface TopbarInfo {
  brandTitle: string;
  brandSubtitle: string;
  brandAriaLabel: string;
  shareTitle: string;
  shareText: string;
  ctaLabel: string;
  ctaPath: AppRoute;
  drawerBrandTitle: string;
  drawerBrandSubtitle: string;
  drawerPrimaryCtaLabel: string;
  drawerPrimaryCtaPath: AppRoute;
  drawerSecondaryCtaLabel: string;
  drawerSecondaryCtaPath: AppRoute;
}

export interface NewsTickerConfig {
  enabled: boolean;
  badge: string;
  extraAnnouncements: string[];
}

export interface FooterInfo {
  brandTitle: string;
  brandSubtitle: string;
  brandEmblemAlt: string;
  description: string;
  motto: string;
  exploreHeading: string;
  governanceHeading: string;
  secretariatTitle: string;
  secretariatNote: string;
  waoOfficeLabel: string;
  waoOfficeDetails: string;
  affiliationsLine: string;
  locationLine: string;
  disclaimerText: string;
}

export interface HomeDisplaySettings {
  newsCount: number;
  dojosCount: number;
  galleryCount: number;
  testimonialsCount: number;
}

export interface HeroBannerInfo {
  kicker: string;
  titleLine1: string;
  titleAccent: string;
  subtitle: string;
  backgroundImage: string;
  backgroundAlt: string;
  primaryCtaLabel: string;
  primaryCtaPath: AppRoute;
  secondaryCtaLabel: string;
  secondaryCtaPath: AppRoute;
  galleryCardLabel: string;
  galleryCardCtaLabel: string;
  galleryCardImage: string;
  galleryCardAlt: string;
  eventsCardKicker: string;
  eventsCardVenue: string;
  eventsCardImage: string;
  eventsCardAlt: string;
  achievementsCardLabel: string;
  achievementsCardCtaLabel: string;
  achievementsCardImage: string;
  achievementsCardAlt: string;
}

export interface HomeDisciplineCard {
  id: "taolu" | "sanda";
  indexLabel: string;
  watermark: string;
  title: string;
  description: string;
  icon: IconName;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
}

export interface HomeDisciplinesOverview {
  kicker: string;
  headingPrefix: string;
  headingAccent: string;
  intro: string;
  cards: [HomeDisciplineCard, HomeDisciplineCard];
}

export interface HomeSectionsCopy {
  spotlight: {
    kicker: string;
    headingPrefix: string;
    headingAccent: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    statNationalGamesLabel: string;
    statNationalsLabel: string;
    statStatePrefix: string;
    newsCtaLabel: string;
  };
  dojos: {
    kicker: string;
    headingPrefix: string;
    headingAccent: string;
    viewAllCtaPrefix: string;
    viewAllCtaSuffix: string;
    cardCtaLabel: string;
    contactComingSoonLabel: string;
  };
  testimonials: {
    kicker: string;
    headingPrefix: string;
    headingAccent: string;
    ctaLabel: string;
    confirmedLabel: string;
  };
  affiliations: {
    kicker: string;
    headingPrefix: string;
    headingAccent: string;
    subtitleWithPartners: string;
    subtitleStandalone: string;
    partnerEnquiryLabel: string;
  };
}

export interface AchievementSpotlightInfo {
  featuredAchievementId: string;
  kicker: string;
  clubLocation: string;
  eventBadge: string;
  medalBadge: string;
  locationBadge: string;
  headlineSuffix: string;
  narrativeExtension: string;
  image: string;
  imageAlt: string;
  bannerKicker: string;
  bannerHeadline: string;
  bannerSummary: string;
}

export interface AffiliationItem {
  code: string;
  name: string;
  role: string;
  note: string;
  isHidden?: boolean;
}

export interface CorporatePartner {
  image: string;
  name: string;
  note: string;
  isHidden?: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  quote: string;
  verified: boolean;
  isHidden?: boolean;
}
