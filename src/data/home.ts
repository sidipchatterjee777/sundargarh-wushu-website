import type {
  AchievementSpotlightInfo,
  AffiliationItem,
  CorporatePartner,
  HeroBannerInfo,
  HomeDisciplinesOverview,
  HomeDisplaySettings,
  HomeSectionsCopy,
  TestimonialItem,
} from "../types/sdwa";
import { ASSETS } from "./assets";

export const HOME_DISPLAY_SETTINGS: HomeDisplaySettings = {
  newsCount: 3,
  dojosCount: 3,
  galleryCount: 3,
  testimonialsCount: 3,
};

export const HERO_BANNER: HeroBannerInfo = {
  kicker: "Official District Sports Association · Est. Under WAO (1992)",
  titleLine1: "Unleash the",
  titleAccent: "Wushu spirit.",
  subtitle:
    "Discipline, strength, and unity — cultivating Taolu forms and Sanda combat champions from Sundargarh's block dojos to the National Games podium.",
  backgroundImage: ASSETS.wushuHero,
  backgroundAlt: "Wushu Taolu athlete executing airborne Gunshu routine",
  primaryCtaLabel: "Explore Dojos",
  primaryCtaPath: "/dojos",
  secondaryCtaLabel: "District Trials & Events",
  secondaryCtaPath: "/events",
  galleryCardLabel: "District Squad",
  galleryCardImage: ASSETS.districtTeam,
  galleryCardAlt: "Sundargarh District Wushu team",
  eventsCardKicker: "Taolu · Sanda · District Trials",
  eventsCardVenue: "Sector-7 Community Centre, Rourkela",
  eventsCardImage: ASSETS.wushuAction,
  eventsCardAlt: "Wushu athlete executing airborne Gunshu routine",
  achievementsCardLabel: "National Games Bronze",
  achievementsCardImage: ASSETS.riyaMedal,
  achievementsCardAlt: "Riya Thakur holding National Games medal",
};

export const HOME_DISCIPLINES: HomeDisciplinesOverview = {
  kicker: "Two Olympic-Recognised Disciplines",
  headingPrefix: "Taolu &",
  headingAccent: "Sanda",
  intro:
    "Every SDWA-affiliated club trains athletes across IWUF-standard forms (Taolu) and full-contact combat (Sanda) under WAO and WAI competition rules.",
  cards: [
    {
      id: "taolu",
      indexLabel: "01 · Forms & Weapons",
      watermark: "套路",
      title: "Taolu",
      description:
        "Precision martial choreography combining barehand styles (Changquan, Nanquan, Taijiquan) and traditional weapons (Gunshu staff, Jianshu sword, Daoshu broadsword, Qiangshu spear). Scored on power, balance, and acrobatic difficulty.",
      icon: "spark",
      primaryCtaLabel: "View Taolu Categories",
      primaryCtaTo: "/events?tab=taolu",
      secondaryCtaLabel: "Scoring & Rules",
      secondaryCtaTo: "/faqs",
    },
    {
      id: "sanda",
      indexLabel: "02 · Full-Contact Combat",
      watermark: "散打",
      title: "Sanda",
      description:
        "Dynamic full-contact Wushu sparring blending crisp striking (punches and kicks) with fast wrestling takedowns and platform ring-outs across Sub-Junior, Junior, and Senior weight classes.",
      icon: "shield",
      primaryCtaLabel: "View Weight Categories",
      primaryCtaTo: "/events?tab=sanda",
      secondaryCtaLabel: "Weigh-In & Medical Docs",
      secondaryCtaTo: "/events?tab=docs",
    },
  ],
};

export const ACHIEVEMENT_SPOTLIGHT: AchievementSpotlightInfo = {
  featuredAchievementId: "riya-ng-2025",
  kicker: "Featured Athlete Spotlight",
  clubLocation: "Original Power Club · Rourkela",
  eventBadge: "38th National Games",
  medalBadge: "Bronze · Gunshu",
  locationBadge: "Dehradun · 2025",
  headlineSuffix: "From Rourkela's Mat to the National Games Podium",
  narrativeExtension:
    "Alongside Sundargarh's National Championship junior and sub-junior medalists (2018, 2019, 2024), Sempai Sujan Kumar Rath, and 2026–27 State champion Deebyanshu Shekhar Dhal, Sundargarh remains a powerhouse of Odisha Wushu.",
  image: ASSETS.nationalGamesTeam,
  imageAlt: "Sundargarh and Odisha athletes at the 38th National Games",
  bannerKicker: "District Podium Record",
  bannerHeadline: "Multi-Generation National & State Medalist Legacy",
  bannerSummary:
    "From Sempai Sujan Kumar Rath's pioneering breakthrough as Sundargarh's first National Taolu medalist to Riya Thakur's 2025 National Games Bronze and Deebyanshu Shekhar Dhal's 2026–27 State Gold & Bronze, Sundargarh athletes consistently medal across Sub-Junior, Junior, and Senior levels.",
};

export const AFFILIATIONS: AffiliationItem[] = [
  {
    code: "WAO",
    name: "Wushu Association of Odisha",
    role: "Parent State Body (Est. 1992)",
    note: "Governing body for Wushu across Odisha; conducts State Championships, official coaching clinics, and WAI athlete registration.",
  },
  {
    code: "WAI",
    name: "Wushu Association of India",
    role: "National Federation",
    note: "Recognised by MYAS & IOA; governs Sub-Junior, Junior, and Senior National Wushu Championships and technical officiating.",
  },
  {
    code: "OOA",
    name: "Odisha Olympic Association",
    role: "State Olympic Recognition",
    note: "Coordinates multi-sport state representation and Odisha contingent nominations for the National Games.",
  },
];

export const CORPORATE_PARTNERS: CorporatePartner[] = [];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-parent-rajgangpur",
    name: "Parent Representative (Rajgangpur Hub)",
    role: "Sub-Junior Athlete Guardian",
    affiliation: "Rajgangpur School & Block Pathway",
    quote:
      "Clear weigh-in guidelines, MBBS medical checks, and affiliated Rourkela coaching desks help parents trust the safety and fairness of District Selection Trials.",
    verified: false,
  },
];

export const HOME_SECTIONS_COPY: HomeSectionsCopy = {
  spotlight: {
    kicker: "Podium Honours & Updates",
    headingPrefix: "Achievement &",
    headingAccent: "News Spotlights",
    primaryCtaLabel: "Full Roll of Honour",
    secondaryCtaLabel: "All News & Circulars",
    statNationalGamesLabel: "National Games",
    statNationalsLabel: "National Champs",
    statStatePrefix: "State",
    newsCtaLabel: "Read Full Notice",
  },
  dojos: {
    kicker: "Train Across Sundargarh",
    headingPrefix: "Dojo",
    headingAccent: "Quick-Links",
    viewAllCtaPrefix: "View All",
    viewAllCtaSuffix: "Dojos & Block Hubs",
    cardCtaLabel: "Details",
    contactComingSoonLabel: "Contact details coming soon",
  },
  testimonials: {
    kicker: "Voices From The Mat",
    headingPrefix: "Athlete & Coach",
    headingAccent: "Testimonials",
    ctaLabel: "Meet SDWA Faculty",
    confirmedLabel: "Confirmed",
  },
  affiliations: {
    kicker: "Recognised Sporting Governance",
    headingPrefix: "Recognised",
    headingAccent: "Affiliations",
    subtitleWithPartners:
      "Operating within India's official Olympic and Wushu governance pyramid alongside Odisha's premier public-sector sports supporters.",
    subtitleStandalone: "Operating within India's official Olympic and Wushu governance pyramid.",
    partnerEnquiryLabel: "Partnership Enquiry",
  },
};
