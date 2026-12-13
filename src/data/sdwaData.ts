import associationPortrait from "../assets/sdwa/association-portrait.webp";
import athleteMedalOne from "../assets/sdwa/athlete-medal-one.webp";
import athleteMedalTwo from "../assets/sdwa/athlete-medal-two.webp";
import districtTeam from "../assets/sdwa/district-team.webp";
import dojoOriginalPower from "../assets/sdwa/dojo-original-power.webp";
import dojoPumas from "../assets/sdwa/dojo-pumas.webp";
import dojoSurabhi from "../assets/sdwa/dojo-surabhi.webp";
import emblem from "../assets/sdwa/emblem.png";
import leadership from "../assets/sdwa/leadership.webp";
import nationalGamesTeam from "../assets/sdwa/national-games-team.webp";
import partnerOmc from "../assets/sdwa/partner-omc.webp";
import partnerSail from "../assets/sdwa/partner-sail.webp";
import partnerSportsOdisha from "../assets/sdwa/partner-sports-odisha.webp";
import podiumTeam from "../assets/sdwa/podium-team.webp";
import riyaMedal from "../assets/sdwa/riya-medal.webp";
import stateTeam from "../assets/sdwa/state-team.webp";
import wushuAction from "../assets/sdwa/wushu-action.webp";
import wushuHero from "../assets/wushu-hero.webp";
import type { IconName } from "../components/Icons";
import type { AppRoute } from "../router";

export const ASSETS = {
  emblem,
  wushuHero,
  wushuAction,
  districtTeam,
  stateTeam,
  nationalGamesTeam,
  podiumTeam,
  dojoOriginalPower,
  dojoPumas,
  dojoSurabhi,
  riyaMedal,
  athleteMedalOne,
  athleteMedalTwo,
  leadership,
  associationPortrait,
  partnerOmc,
  partnerSail,
  partnerSportsOdisha,
};

/* -------------------------------------------------------------------------- */
/* ONE: Layout Shell Copy (topbar.*, ticker.*, & footer.*)                    */
/* -------------------------------------------------------------------------- */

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

export const TOPBAR_INFO: TopbarInfo = {
  brandTitle: "Sundargarh District",
  brandSubtitle: "Wushu Association",
  brandAriaLabel: "Sundargarh District Wushu Association Home",
  shareTitle: "Sundargarh District Wushu Association (SDWA)",
  shareText:
    "Explore Wushu training dojos, selection trials, achievements, and news across Sundargarh.",
  ctaLabel: "Join a Dojo",
  ctaPath: "/dojos",
  drawerBrandTitle: "SDWA",
  drawerBrandSubtitle: "Navigation",
  drawerPrimaryCtaLabel: "District Trials 2027",
  drawerPrimaryCtaPath: "/events",
  drawerSecondaryCtaLabel: "Contact Secretariat",
  drawerSecondaryCtaPath: "/contact",
};

export interface NewsTickerConfig {
  enabled: boolean;
  badge: string;
  extraAnnouncements: string[];
}

export const NEWS_TICKER_CONFIG: NewsTickerConfig = {
  enabled: true,
  badge: "SDWA Bulletins",
  extraAnnouncements: [
    "WAO Bye-Law Amendment Notice ahead of 2027 District Elections [VERIFY]",
    "WAI Athlete Portal ID & MBBS Medical Fitness mandatory for District Trials",
  ],
};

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

export const FOOTER_INFO: FooterInfo = {
  brandTitle: "Sundargarh District",
  brandSubtitle: "Wushu Association",
  brandEmblemAlt: "Sundargarh District Wushu Association emblem",
  description:
    "Affiliated district unit of the Wushu Association of Odisha (WAO, est. 1992). Developing Taolu and Sanda athletes across Rourkela, Rajgangpur, Panposh, and Talasara.",
  motto: "Discipline · Strength · Unity",
  exploreHeading: "Explore SDWA",
  governanceHeading: "Governance & Verification",
  secretariatTitle: "District Secretariat (Rourkela)",
  secretariatNote:
    "Official Sundargarh office-bearer phone & email are pending confirmation.",
  waoOfficeLabel: "WAO State Office:",
  waoOfficeDetails:
    "B-24, Kanak Nagar, Unit-III, Bhubaneswar 751001 · +91 94370 22444 · wao2012@gmail.com",
  affiliationsLine: "Affiliated to WAO · WAI · Odisha Olympic Association",
  locationLine: "Rourkela · Sundargarh · Odisha · India",
  disclaimerText:
    "Sundargarh District Wushu Association (SDWA). Prototype portal — items marked [VERIFY] require official SDWA / WAO confirmation prior to gazetted publication.",
};

/* -------------------------------------------------------------------------- */
/* ONE: Home Page Display Settings, Hero, Disciplines & Spotlight             */
/* -------------------------------------------------------------------------- */

export interface HomeDisplaySettings {
  newsCount: number;
  dojosCount: number;
  galleryCount: number;
  testimonialsCount: number;
}

export const HOME_DISPLAY_SETTINGS: HomeDisplaySettings = {
  newsCount: 3,
  dojosCount: 3,
  galleryCount: 3,
  testimonialsCount: 3,
};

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
  galleryCardImage: string;
  galleryCardAlt: string;
  eventsCardKicker: string;
  eventsCardVenue: string;
  eventsCardImage: string;
  eventsCardAlt: string;
  achievementsCardLabel: string;
  achievementsCardImage: string;
  achievementsCardAlt: string;
}

export const HERO_BANNER: HeroBannerInfo = {
  kicker: "Official District Sports Association · Est. Under WAO (1992)",
  titleLine1: "Unleash the",
  titleAccent: "Wushu spirit.",
  subtitle:
    "Discipline, strength, and unity — cultivating Taolu forms and Sanda combat champions from Sundargarh's block dojos to the National Games podium.",
  backgroundImage: wushuHero,
  backgroundAlt: "Wushu Taolu athlete executing airborne Gunshu routine",
  primaryCtaLabel: "Explore Dojos",
  primaryCtaPath: "/dojos",
  secondaryCtaLabel: "District Trials & Events",
  secondaryCtaPath: "/events",
  galleryCardLabel: "District Squad",
  galleryCardImage: districtTeam,
  galleryCardAlt: "Sundargarh District Wushu team",
  eventsCardKicker: "Taolu · Sanda · District Trials",
  eventsCardVenue: "Sector-7 Community Centre, Rourkela",
  eventsCardImage: wushuAction,
  eventsCardAlt: "Wushu athlete executing airborne Gunshu routine",
  achievementsCardLabel: "National Games Bronze",
  achievementsCardImage: riyaMedal,
  achievementsCardAlt: "Riya Thakur holding National Games medal",
};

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

export const ACHIEVEMENT_SPOTLIGHT: AchievementSpotlightInfo = {
  featuredAchievementId: "riya-ng-2025",
  kicker: "Featured Athlete Spotlight",
  clubLocation: "Original Power Club · Rourkela",
  eventBadge: "38th National Games",
  medalBadge: "Bronze · Gunshu",
  locationBadge: "Dehradun · 2025",
  headlineSuffix: "From Rourkela's Mat to the National Games Podium",
  narrativeExtension:
    "Alongside national medalists Samridhi (2024), Aditya Jena (2019), Pradyumna Behera (2018), Sempai Sujan Kumar Rath, and 2026–27 State champion Deebyanshu Shekhar Dhal, Sundargarh remains a powerhouse of Odisha Wushu.",
  image: nationalGamesTeam,
  imageAlt: "Sundargarh and Odisha athletes at the 38th National Games",
  bannerKicker: "District Podium Record",
  bannerHeadline: "Multi-Generation National & State Medalist Legacy",
  bannerSummary:
    "From Sempai Sujan Kumar Rath's pioneering breakthrough as Sundargarh's first National Taolu medalist to Riya Thakur's 2025 National Games Bronze and Deebyanshu Shekhar Dhal's 2026–27 State Gold & Bronze, Sundargarh athletes consistently medal across Sub-Junior, Junior, and Senior levels.",
};

/* -------------------------------------------------------------------------- */
/* MANY: Affiliations, Corporate Partners & Testimonials                      */
/* -------------------------------------------------------------------------- */

export interface AffiliationItem {
  code: string;
  name: string;
  role: string;
  note: string;
  isHidden?: boolean;
}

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

export interface CorporatePartner {
  image: string;
  name: string;
  note: string;
  isHidden?: boolean;
}

export const CORPORATE_PARTNERS: CorporatePartner[] = [
  {
    image: partnerOmc,
    name: "Odisha Mining Corporation (OMC)",
    note: "Supporting youth sport development, grassroots infrastructure, and tribal-belt athletic pathways in Odisha.",
  },
  {
    image: partnerSportsOdisha,
    name: "Sports Odisha (DSYS)",
    note: "Department of Sports & Youth Services, Government of Odisha — state high-performance & championship support.",
  },
  {
    image: partnerSail,
    name: "SAIL · Rourkela Steel Plant",
    note: "Supporting Rourkela civic sports venues, community centres, and steel-city athletic initiatives.",
  },
];

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  quote: string;
  verified: boolean;
  isHidden?: boolean;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-riya-thakur",
    name: "Riya Thakur",
    role: "National Games Bronze Medalist · Women's Gunshu",
    affiliation: "Original Power Club, Rourkela",
    quote:
      "Training on Rourkela's mats under Coach Suranjan and competing in Odisha State Championships gave me the technical discipline to reach the 38th National Games podium.",
    verified: true,
  },
  {
    id: "test-sujan-rath",
    name: "Sempai Sujan Kumar Rath",
    role: "Chief Instructor & Sundargarh's 1st National Taolu Medalist",
    affiliation: "PUMAS International · Chhend, Basanty Nagar, Sector-14",
    quote:
      "Consistent district trials and structured Taolu weapon coaching allow young athletes from Rourkela and surrounding blocks to transition smoothly to WAO state camps.",
    verified: true,
  },
  {
    id: "test-parent-rajgangpur",
    name: "Parent Representative (Rajgangpur Hub)",
    role: "Sub-Junior Athlete Guardian",
    affiliation: "Rajgangpur School & Block Pathway",
    quote:
      "Clear weigh-in guidelines, MBBS medical checks, and verified Rourkela coaching desks help parents trust the safety and fairness of District Selection Trials.",
    verified: false,
  },
  {
    id: "test-sarat-das",
    name: "Sarat Kumar Das",
    role: "WAI National Referee & Judge",
    affiliation: "Surabhi Sports Society · Sector-7 / Jhartarang",
    quote:
      "Enforcing up-to-date IWUF scoring standards at district level prepares Sundargarh athletes to compete with confidence at State and National Championships.",
    verified: true,
  },
];

/* -------------------------------------------------------------------------- */
/* ONE: About Intro, Vision & Mission, Core Values                            */
/* -------------------------------------------------------------------------- */

export interface AboutIntroInfo {
  pageKicker: string;
  pageTitle: string;
  pageAccentWord: string;
  pageDescription: string;
  pageBackdropImage: string;
  storyKicker: string;
  storyHeadingPrefix: string;
  storyHeadingAccent: string;
  storyParagraph: string;
  image: string;
  imageAlt: string;
  imageKicker: string;
  imageCaption: string;
  pathwayKicker: string;
  pathwayHeadingPrefix: string;
  pathwayHeadingAccent: string;
  pathwayDescription: string;
  executiveKicker: string;
  executiveHeadingPrefix: string;
  executiveHeadingAccent: string;
  executiveNoticeTitle: string;
  executiveNoticeBody: string;
  technicalKicker: string;
  technicalHeadingPrefix: string;
  technicalHeadingAccent: string;
}

export const ABOUT_INTRO: AboutIntroInfo = {
  pageKicker: "Affiliated to Wushu Association of Odisha · Est. 1992",
  pageTitle: "About Sundargarh",
  pageAccentWord: "Wushu Association",
  pageDescription:
    "Building disciplined Taolu and Sanda athletes across Rourkela, Rajgangpur, Panposh, and Talasara through transparent district governance and WAI-certified coaching.",
  pageBackdropImage: stateTeam,
  storyKicker: "Our Story & Mission",
  storyHeadingPrefix: "From steel-city mats to",
  storyHeadingAccent: "National Games",
  storyParagraph:
    "The Sundargarh District Wushu Association (SDWA) serves as the official district-level unit of the Wushu Association of Odisha (WAO, established in 1992). From pioneering Taolu breakthroughs by Sempai Sujan Kumar Rath to hosting the 23rd and 30th Odisha State Wushu Championships in Rourkela and celebrating Riya Thakur's Women's Gunshu Bronze at the 38th National Games in Dehradun (2025), Sundargarh stands among Odisha's most resilient Wushu hubs.",
  image: districtTeam,
  imageAlt: "Sundargarh District Wushu Association athletes and coaches",
  imageKicker: "Odisha State Pathway",
  imageCaption: "Sundargarh District Contingent · Rourkela & Block Hubs",
  pathwayKicker: "Recognition & Affiliation Chain",
  pathwayHeadingPrefix: "Governance",
  pathwayHeadingAccent: "Pathway",
  pathwayDescription:
    "WAO → WAI → IWUF / MYAS / Khelo India / SGFI / AIU. Every verified district trialist enters an officially recognised national and international competition structure.",
  executiveKicker: "District Office-Bearers",
  executiveHeadingPrefix: "Executive",
  executiveHeadingAccent: "Committee",
  executiveNoticeTitle: "Official District Office-Bearer Confirmation Notice",
  executiveNoticeBody:
    "Following WAO's October 2025 circular directing district units to amend bye-laws ahead of the 2027 elections, exact names for the Sundargarh District President and General Secretary are marked [VERIFY] until published by WAO Bhubaneswar.",
  technicalKicker: "Technical Leadership & Coaching Faculty",
  technicalHeadingPrefix: "Verified",
  technicalHeadingAccent: "Coaches & Referees",
};

export interface VisionMissionInfo {
  visionTitle: string;
  visionStatement: string;
  missionTitle: string;
  missionStatement: string;
}

export const VISION_MISSION: VisionMissionInfo = {
  visionTitle: "District Vision",
  visionStatement:
    "Establish Sundargarh as Odisha's benchmark grassroots-to-podium Wushu ecosystem across Rourkela, Rajgangpur, Panposh, and Talasara.",
  missionTitle: "Threefold Mission",
  missionStatement:
    "Our mission is threefold: expand grassroots self-defence and Wushu literacy into every block, enforce fair WAI/IWUF technical officiating at District Selection Trials, and support athletes along state, university, school, and national pathways.",
};

export interface CoreValueItem {
  id: "discipline" | "strength" | "unity";
  title: string;
  subtitle: string;
  icon: IconName;
}

export interface CoreValuesInfo {
  discipline: CoreValueItem;
  strength: CoreValueItem;
  unity: CoreValueItem;
}

export const CORE_VALUES: CoreValuesInfo = {
  discipline: {
    id: "discipline",
    title: "Discipline",
    subtitle: "WAI & IWUF Rules",
    icon: "shield",
  },
  strength: {
    id: "strength",
    title: "Strength",
    subtitle: "Taolu & Sanda Prep",
    icon: "flame",
  },
  unity: {
    id: "unity",
    title: "Unity",
    subtitle: "All Sundargarh Blocks",
    icon: "users",
  },
};

/* -------------------------------------------------------------------------- */
/* MANY: Governance Pathway & Unified Members (members.*)                     */
/* -------------------------------------------------------------------------- */

export interface GovernanceStep {
  stage: string;
  abbr: string;
  title: string;
  description: string;
  isHidden?: boolean;
}

export const GOVERNANCE_PATHWAY: GovernanceStep[] = [
  {
    stage: "01",
    abbr: "SDWA",
    title: "Sundargarh District Wushu Association",
    description:
      "Block scouting, dojo registration, and annual District Selection Trials in Rourkela.",
  },
  {
    stage: "02",
    abbr: "WAO",
    title: "Wushu Association of Odisha (Est. 1992)",
    description:
      "State Championships, state camps, and official squad selection for Odisha.",
  },
  {
    stage: "03",
    abbr: "WAI",
    title: "Wushu Association of India",
    description:
      "Sanctions National Championships (Sub-Junior, Junior, Senior) and National Athlete IDs.",
  },
  {
    stage: "04",
    abbr: "IWUF / MYAS",
    title: "IWUF · MYAS · Khelo India · SGFI · AIU",
    description:
      "National Games, Khelo India Youth/University Games, SGFI School Nationals, AIU Inter-University, and IWUF International events.",
  },
];

export interface ExecutiveMember {
  role: string;
  name: string;
  verified: boolean;
  note: string;
  reportsTo?: string;
  isHidden?: boolean;
}

export interface CoachProfile {
  name: string;
  role: string;
  club: string;
  location: string;
  phone?: string;
  email?: string;
  verified: boolean;
  highlight: string;
  image: string;
  reportsTo?: string;
  isHidden?: boolean;
}

export type MemberCategory = "Executive" | "Technical";

export interface MemberItem {
  id: string;
  category: MemberCategory;
  role: string;
  name: string;
  verified: boolean;
  reportsTo?: string;
  isHidden?: boolean;
  note?: string;
  club?: string;
  location?: string;
  phone?: string;
  email?: string;
  highlight?: string;
  image?: string;
}

export const MEMBERS: MemberItem[] = [
  {
    id: "exec-president",
    category: "Executive",
    role: "District President",
    name: "Office-Bearer Roster Pending",
    verified: false,
    reportsTo: "Wushu Association of Odisha (WAO)",
    note: "Official name & tenure confirmation pending from SDWA / WAO Bhubaneswar.",
  },
  {
    id: "exec-general-secretary",
    category: "Executive",
    role: "General Secretary",
    name: "Office-Bearer Roster Pending",
    verified: false,
    reportsTo: "District President",
    note: "Official secretariat signatory pending confirmation ahead of 2027 bye-law cycle.",
  },
  {
    id: "exec-vice-president",
    category: "Executive",
    role: "Vice President (I & II)",
    name: "2 Positions · Pending",
    verified: false,
    reportsTo: "District President",
    note: "District representation across Rourkela & Sundargarh blocks.",
  },
  {
    id: "exec-joint-secretary",
    category: "Executive",
    role: "Joint Secretary",
    name: "Position Pending",
    verified: false,
    reportsTo: "General Secretary",
    note: "Assists with trial documentation, weigh-ins, and block coordination.",
  },
  {
    id: "exec-treasurer",
    category: "Executive",
    role: "Treasurer",
    name: "Position Pending",
    verified: false,
    reportsTo: "District President",
    note: "Manages championship fees, affiliation renewals, and audited accounts.",
  },
  {
    id: "exec-committee-members",
    category: "Executive",
    role: "Executive Members (4)",
    name: "Block & Club Nominees",
    verified: false,
    reportsTo: "General Secretary",
    note: "Nominated by affiliated clubs in Rourkela, Rajgangpur, Panposh & Talasara.",
  },
  {
    id: "tech-sujan-rath",
    category: "Technical",
    name: "Sempai Sujan Kumar Rath",
    role: "Chief Instructor & Sundargarh's 1st National Taolu Medalist",
    club: "PUMAS International",
    location: "Chhend · Basanty Nagar · Sector-14 (Rourkela)",
    phone: "+91-9937105403",
    email: "pumasrkl@gmail.com",
    verified: true,
    reportsTo: "General Secretary",
    highlight:
      "Pioneer Taolu medalist for Sundargarh at the National level; leads three Rourkela training branches.",
    image: leadership,
  },
  {
    id: "tech-sarat-das",
    category: "Technical",
    name: "Sarat Kumar Das",
    role: "National Referee & Judge",
    club: "Surabhi Sports Society / Martial Arts Academy",
    location: "Sector-7 / Jhartarang (Rourkela)",
    phone: "+91-9438587785",
    verified: true,
    reportsTo: "General Secretary",
    highlight:
      "Certified WAI National Referee & Judge overseeing technical scoring, rules compliance, and district officiating.",
    image: associationPortrait,
  },
  {
    id: "tech-coach-suranjan",
    category: "Technical",
    name: "Coach Suranjan",
    role: "Head Coach · Taolu & Sanda",
    club: "Original Power Club",
    location: "Rourkela",
    verified: true,
    reportsTo: "General Secretary",
    highlight:
      "Credited in Times of India reporting as coach of 38th National Games Bronze medalist Riya Thakur.",
    image: dojoOriginalPower,
  },
  {
    id: "tech-jitendra-kumar",
    category: "Technical",
    name: "Coach Jitendra Kumar",
    role: "Wushu & Conditioning Coach",
    club: "Sector-6 Wushu & Conditioning",
    location: "Sector-6, Rourkela",
    phone: "+91-9776414450",
    verified: false,
    reportsTo: "General Secretary",
    highlight:
      "Focuses on Sanda conditioning, footwork, and youth strength preparation in Sector-6.",
    image: dojoSurabhi,
  },
];

/* -------------------------------------------------------------------------- */
/* MANY: Dojo Localities (localities.*), Dojos (dojos.*), & Dojo Notes        */
/* -------------------------------------------------------------------------- */

export type DojoBlock = "All" | "Rourkela" | "Rajgangpur" | "Panposh" | "Talasara";

export interface LocalityOption {
  id: string;
  label: string;
  dojoBlock?: Exclude<DojoBlock, "All">;
  isDojoFilter: boolean;
  isHidden?: boolean;
}

export const DOJO_LOCALITIES: LocalityOption[] = [
  { id: "rourkela", label: "Rourkela", dojoBlock: "Rourkela", isDojoFilter: true },
  { id: "rajgangpur", label: "Rajgangpur", dojoBlock: "Rajgangpur", isDojoFilter: true },
  { id: "panposh", label: "Panposh", dojoBlock: "Panposh", isDojoFilter: true },
  { id: "talasara", label: "Talasara", dojoBlock: "Talasara", isDojoFilter: true },
  { id: "other-block", label: "Other Sundargarh Block", isDojoFilter: false },
];

export interface DojoItem {
  id: string;
  name: string;
  block: Exclude<DojoBlock, "All">;
  subArea: string;
  branches?: string[];
  coach: string;
  coachCredential: string;
  phone?: string;
  email?: string;
  disciplines: string[];
  schedule: string;
  verified: boolean;
  description: string;
  image: string;
  mapUrl?: string;
  coordinates?: { lat: number; lng: number };
  isHidden?: boolean;
}

export const DOJOS: DojoItem[] = [
  {
    id: "original-power-club",
    name: "Original Power Club",
    block: "Rourkela",
    subArea: "Rourkela Civic Core",
    coach: "Coach Suranjan",
    coachCredential: "Coach of 38th National Games Medalist Riya Thakur",
    disciplines: ["Taolu (Gunshu & Changquan)", "Sanda", "Athletic Conditioning"],
    schedule: "Morning & Evening batches · Contact SDWA / club desk",
    verified: true,
    description:
      "Home training club of 38th National Games Women's Gunshu Bronze medalist Riya Thakur. Emphasises competition-grade Taolu forms, weapon routines, and championship preparation.",
    image: dojoOriginalPower,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Rourkela+Sundargarh+Odisha",
    coordinates: { lat: 22.2604, lng: 84.8536 },
  },
  {
    id: "pumas-international",
    name: "PUMAS International",
    block: "Rourkela",
    subArea: "Chhend · Basanty Nagar · Sector-14",
    branches: ["Chhend Colony", "Basanty Nagar", "Sector-14"],
    coach: "Sempai Sujan Kumar Rath",
    coachCredential: "Sundargarh's 1st National Taolu Medalist",
    phone: "+91-9937105403",
    email: "pumasrkl@gmail.com",
    disciplines: ["Taolu Forms & Weapons", "Sanda Combat", "Youth Foundation"],
    schedule: "3 Active Rourkela Branches · Evening Training",
    verified: true,
    description:
      "Multi-branch Wushu academy operating across Chhend, Basanty Nagar, and Sector-14 in Rourkela under Sempai Sujan Kumar Rath, mentoring sub-junior, junior, and senior athletes.",
    image: dojoPumas,
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Chhend+Colony+Rourkela+Odisha",
    coordinates: { lat: 22.2389, lng: 84.8195 },
  },
  {
    id: "surabhi-sports-society",
    name: "Surabhi Sports Society / Martial Arts Academy",
    block: "Rourkela",
    subArea: "Sector-7 / Jhartarang",
    branches: ["Sector-7", "Jhartarang"],
    coach: "Sarat Kumar Das",
    coachCredential: "National Referee & Judge (WAI)",
    phone: "+91-9438587785",
    disciplines: ["Sanda Sparring", "Taolu", "Competition Rules & Judging"],
    schedule: "Daily Technical & Sparring Sessions",
    verified: true,
    description:
      "Guided by National Referee & Judge Sarat Kumar Das, preparing athletes across Sector-7 and Jhartarang with strict adherence to IWUF/WAI scoring and combat regulations.",
    image: dojoSurabhi,
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Sector+7+Rourkela+Sundargarh+Odisha",
    coordinates: { lat: 22.2492, lng: 84.8536 },
  },
  {
    id: "sector-6-conditioning",
    name: "Sector-6 Wushu & Conditioning",
    block: "Rourkela",
    subArea: "Sector-6, Rourkela",
    coach: "Coach Jitendra Kumar",
    coachCredential: "Block & Conditioning Coach",
    phone: "+91-9776414450",
    disciplines: ["Sanda Conditioning", "Agility & Core", "Beginner Fundamentals"],
    schedule: "Morning & Evening Slots (Confirm via phone)",
    verified: false,
    description:
      "Neighborhood conditioning and Wushu fundamentals centre in Sector-6 focusing on endurance, pad work, and district trial readiness.",
    image: wushuHero,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Sector+6+Rourkela+Odisha",
    coordinates: { lat: 22.2535, lng: 84.8588 },
  },
  {
    id: "dalmia-vidya-mandir",
    name: "Dalmia Vidya Mandir School Hub",
    block: "Rajgangpur",
    subArea: "Rajgangpur Municipal Area",
    coach: "School Sports & Visiting SDWA Faculty",
    coachCredential: "School & Block Grassroots Hub",
    disciplines: ["School Wushu", "Taolu Basics", "SGFI / Sub-Junior Prep"],
    schedule: "After-School & Camp Schedule",
    verified: false,
    description:
      "Rajgangpur school-linked Wushu training hub nurturing Sub-Junior and Junior student athletes for District Selection Trials and SGFI pathways.",
    image: stateTeam,
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=Dalmia+Vidya+Mandir+Rajgangpur+Odisha",
    coordinates: { lat: 22.1772, lng: 84.5818 },
  },
  {
    id: "panposh-block-hub",
    name: "Panposh Block Wushu Hub",
    block: "Panposh",
    subArea: "Panposh Sub-Division",
    coach: "Block Coordinator Pending",
    coachCredential: "Block Outreach Centre",
    disciplines: ["Grassroots Taolu", "Sanda Footwork", "Self-Defence Camps"],
    schedule: "Weekend & Camp Batches",
    verified: false,
    description:
      "Block-level scouting and community self-defence hub connecting Panposh athletes with Rourkela technical coaches and district trials.",
    image: districtTeam,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Panposh+Rourkela+Odisha",
    coordinates: { lat: 22.2266, lng: 84.8035 },
  },
  {
    id: "talasara-block-hub",
    name: "Talasara Block Wushu Hub",
    block: "Talasara",
    subArea: "Talasara Block, Sundargarh",
    coach: "Block Coordinator Pending",
    coachCredential: "Rural & Tribal Talent Hub",
    disciplines: ["Sanda Talent Scouting", "Fitness & Stance", "District Trial Feeders"],
    schedule: "Seasonal Coaching Camps",
    verified: false,
    description:
      "Grassroots outreach initiative in Talasara block identifying rural and tribal youth athletes for WAO/SDWA coaching camps.",
    image: podiumTeam,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Talsara+Sundargarh+Odisha",
    coordinates: { lat: 22.3412, lng: 84.0856 },
  },
];

export interface DojoPageNotes {
  saiSagTitle: string;
  saiSagPrefix: string;
  saiSagEmphasis: string;
  saiSagSuffix: string;
  checklistTitle: string;
  checklistBadgeLabel: string;
  checklistBody: string;
  checklistCtaLabel: string;
}

export const DOJO_PAGE_NOTES: DojoPageNotes = {
  saiSagTitle: "Important Note: SAI SAG Sundargarh is Archery-Only",
  saiSagPrefix:
    "Please note that the Sports Authority of India (SAI) Special Area Games (SAG) Centre in Sundargarh operates as an ",
  saiSagEmphasis: "Archery-only",
  saiSagSuffix:
    " residential centre and does not host a SAI Wushu wing. All competitive Wushu coaching in Sundargarh runs through SDWA-affiliated clubs in Rourkela and district block hubs.",
  checklistTitle: "Club Affiliation Checklist",
  checklistBadgeLabel: "[VERIFY] Block Hubs",
  checklistBody:
    "Before enrolling, confirm your club enters athletes in WAO-sanctioned State Championships and maintains active WAI Athlete Portal registrations. Unverified block schedules can be confirmed via our Contact page or WAO Bhubaneswar.",
  checklistCtaLabel: "Verify a Club or Block Hub",
};

/* -------------------------------------------------------------------------- */
/* MANY: Events (events.*), Categories (eventcategories.*), SubEvents         */
/* -------------------------------------------------------------------------- */

export type EventCategory =
  | "All"
  | "District Trials"
  | "State Championship"
  | "National Pathway"
  | "Coaching Camp";

export interface EventCategoryOption {
  id: string;
  label: Exclude<EventCategory, "All">;
  isHidden?: boolean;
}

export const EVENT_CATEGORIES: EventCategoryOption[] = [
  { id: "district-trials", label: "District Trials" },
  { id: "state-championship", label: "State Championship" },
  { id: "national-pathway", label: "National Pathway" },
  { id: "coaching-camp", label: "Coaching Camp" },
];

export interface EventItem {
  id: string;
  category: Exclude<EventCategory, "All">;
  tag: string;
  date: string;
  dateISO?: string;
  title: string;
  location: string;
  summary: string;
  highlight: string;
  image: string;
  verified: boolean;
  isFeatured?: boolean;
  isHidden?: boolean;
  kicker?: string;
  yearBadge?: string;
  seasonLabel?: string;
  noticeBadgeLabel?: string;
  scheduleSummary?: string;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaLabel?: string;
  secondaryCtaLabel?: string;
}

export type EventMilestone = EventItem;

export const EVENTS: EventItem[] = [
  {
    id: "district-trials-2027",
    category: "District Trials",
    tag: "Upcoming District Meet",
    date: "2027 Season",
    dateISO: "2027-02-14",
    title: "Sundargarh District Wushu Championship & Selection Trials",
    location: "Sector-7 Community Centre, Rourkela, Sundargarh",
    summary:
      "Open to Sub-Junior, Junior, and Senior athletes from Rourkela, Rajgangpur, Panposh, Talasara, and affiliated school hubs. Medalists qualify for the Odisha State Selection Camp under WAO.",
    highlight:
      "Exact championship dates will be locked upon receipt of the official WAO / SDWA circular.",
    image: wushuAction,
    verified: false,
    isFeatured: true,
    kicker: "District Selection Notice",
    yearBadge: "2027",
    seasonLabel: "Season Trials · [VERIFY]",
    noticeBadgeLabel: "[VERIFY] Date Pending Circular",
    scheduleSummary:
      "Morning Weigh-In: 07:00 AM · Reporting & Document Check: 08:00 AM",
    ctaTitle: "Register Athlete Interest",
    ctaDescription:
      "Submit athlete block, age group, and Taolu/Sanda preference ahead of weigh-in.",
    ctaLabel: "Register Interest",
    secondaryCtaLabel: "Trial Eligibility FAQs",
  },
  {
    id: "aiu-dec-2026",
    category: "National Pathway",
    tag: "University Nationals · Dec 2026",
    date: "December 2026",
    dateISO: "2026-12-18",
    title: "AIU Inter-University Wushu Championship",
    location: "National University Circuit",
    summary:
      "Annual All India Inter-University Wushu Championship pathway enabling Sundargarh college athletes to compete for national university honours and Khelo India University Games qualification.",
    highlight: "AIU National Pathway · Collegiate Division",
    image: wushuAction,
    verified: false,
  },
  {
    id: "winter-coaching-camp-2026",
    category: "Coaching Camp",
    tag: "District Camp · Dec 2026",
    date: "December 2026",
    dateISO: "2026-12-27",
    title: "Sundargarh Pre-Trial Taolu & Sanda Conditioning Camp",
    location: "Sector-7 & Chhend Centres, Rourkela",
    summary:
      "Intensive technical camp preparing Sub-Junior, Junior, and Senior athletes from all blocks on Nandu rules, weapon inspection, and Sanda ring-out tactics.",
    highlight: "Open to Affiliated Clubs · [VERIFY]",
    image: dojoPumas,
    verified: false,
  },
  {
    id: "state-32-jharsuguda",
    category: "State Championship",
    tag: "State Championship · 2026",
    date: "2026–27 Season",
    dateISO: "2026-08-22",
    title: "32nd Odisha State Wushu Championship",
    location: "Jharsuguda, Odisha",
    summary:
      "Over 400 athletes competed across Sub-Junior, Junior, and Senior categories with digital registration managed via the WAO portal. Deebyanshu Shekhar Dhal secured Gold and Bronze medals for Sundargarh.",
    highlight: "400+ Participants · WAO Online Registration",
    image: districtTeam,
    verified: true,
  },
  {
    id: "state-30-rourkela",
    category: "State Championship",
    tag: "Hosted in Sundargarh · Jul 2024",
    date: "July 2024",
    dateISO: "2024-07-19",
    title: "30th Odisha State Wushu Championship",
    location: "Rourkela, Sundargarh",
    summary:
      "Hosted in Rourkela under WAO supervision, serving as Odisha's official selection event for the 2024 Junior Nationals. Riya Thakur captured Gold on home turf.",
    highlight: "Home Turf State Host · Riya Thakur Gold",
    image: stateTeam,
    verified: true,
  },
  {
    id: "state-23-rourkela",
    category: "State Championship",
    tag: "Historical Milestone · Nov 2018",
    date: "November 2018",
    dateISO: "2018-11-16",
    title: "23rd State Wushu Championship",
    location: "Sector-7 Community Centre, Rourkela",
    summary:
      "Landmark state championship held at Sector-7 Community Centre, establishing Rourkela as a premier Wushu venue in western Odisha.",
    highlight: "Sector-7 Community Centre Host",
    image: podiumTeam,
    verified: true,
  },
];

export interface TaoluEventGroup {
  id: string;
  eventId: string;
  category: string;
  events: string[];
  notes: string;
  isHidden?: boolean;
}

export const TAOLU_EVENTS: TaoluEventGroup[] = [
  {
    id: "taolu-barehand",
    eventId: "district-trials-2027",
    category: "Barehand Routines",
    events: [
      "Changquan (Long Fist)",
      "Nanquan (Southern Fist)",
      "Taijiquan (42 / 24 / Optional)",
    ],
    notes:
      "Judged on quality of movement, difficulty (Nandu), and overall routine performance.",
  },
  {
    id: "taolu-short-weapons",
    eventId: "district-trials-2027",
    category: "Short Weapons",
    events: [
      "Daoshu (Broadsword)",
      "Jianshu (Straight Sword)",
      "Nandao (Southern Broadsword)",
      "Taijijian (Taiji Sword)",
    ],
    notes:
      "Athletes must bring WAI-compliant competition weapons checked at equipment inspection.",
  },
  {
    id: "taolu-long-weapons",
    eventId: "district-trials-2027",
    category: "Long Weapons",
    events: [
      "Gunshu (Cudgel / Staff)",
      "Qiangshu (Spear)",
      "Nangun (Southern Staff)",
    ],
    notes:
      "Sundargarh's flagship National Games bronze discipline (Women's Gunshu — Riya Thakur).",
  },
  {
    id: "taolu-traditional-duilian",
    eventId: "district-trials-2027",
    category: "Traditional & Duilian",
    events: [
      "Traditional Barehand & Weapons",
      "Duilian (Choreographed Sparring Set)",
    ],
    notes:
      "Conducted subject to district entry count and WAO circular schedule.",
  },
];

export interface SandaWeightClass {
  id: string;
  eventId: string;
  division: string;
  weights: string;
  gear: string;
  isHidden?: boolean;
}

export const SANDA_WEIGHT_CLASSES: SandaWeightClass[] = [
  {
    id: "sanda-sub-junior",
    eventId: "district-trials-2027",
    division: "Sub-Junior (Boys & Girls)",
    weights:
      "Under 24 kg · 28 kg · 32 kg · 36 kg · 40 kg · 44 kg · 48 kg · 52 kg · +52 kg",
    gear:
      "Headgear, chest protector, groin guard, shin/instep guards, mouthguard, and 8oz/10oz gloves.",
  },
  {
    id: "sanda-junior",
    eventId: "district-trials-2027",
    division: "Junior (Boys & Girls)",
    weights:
      "48 kg · 52 kg · 56 kg · 60 kg · 65 kg · 70 kg · 75 kg · 80 kg (Boys) / 48–60 kg (Girls)",
    gear:
      "Full WAI-approved protective kit mandatory; two 2-minute rounds (best of 3).",
  },
  {
    id: "sanda-senior",
    eventId: "district-trials-2027",
    division: "Senior (Men & Women)",
    weights:
      "48 kg · 52 kg · 56 kg · 60 kg · 65 kg · 70 kg · 75 kg · 80 kg · 85 kg · 90 kg · +90 kg",
    gear:
      "Standard IWUF/WAI Sanda ring/mat rules; platform push-out, takedown, and clean strike scoring.",
  },
];

export interface TrialDocumentItem {
  id: string;
  eventId: string;
  title: string;
  detail: string;
  mandatory: boolean;
  isHidden?: boolean;
}

export const TRIAL_DOCUMENTS: TrialDocumentItem[] = [
  {
    id: "doc-age-verification",
    eventId: "district-trials-2027",
    title: "Official Weigh-In & Age Verification",
    detail:
      "Original Aadhaar Card + Birth Certificate (or Class X Board Certificate) checked during morning weigh-in. Overweight athletes are disqualified from that weight class.",
    mandatory: true,
  },
  {
    id: "doc-medical-fitness",
    eventId: "district-trials-2027",
    title: "Medical Fitness Certificate",
    detail:
      "Signed and stamped by a Registered Medical Practitioner (MBBS) within 15 days of trials, certifying cardiovascular & physical fitness for full-contact/high-intensity Wushu.",
    mandatory: true,
  },
  {
    id: "doc-indemnity-waiver",
    eventId: "district-trials-2027",
    title: "Parent / Guardian Indemnity Waiver",
    detail:
      "Mandatory for all Sub-Junior and Junior athletes (under 18 years), counter-signed by parent/guardian and forwarding club coach.",
    mandatory: true,
  },
  {
    id: "doc-wai-portal-id",
    eventId: "district-trials-2027",
    title: "WAI Athlete Portal ID & District Bonafide",
    detail:
      "Wushu Association of India (WAI) portal registration number plus Sundargarh residential proof or school/college bonafide certificate.",
    mandatory: true,
  },
];

/* -------------------------------------------------------------------------- */
/* MANY: Gallery Albums (photos.*), Videos (videos.*), & Categories           */
/* -------------------------------------------------------------------------- */

export type GalleryCategory =
  | "All"
  | "National Games"
  | "State Championships"
  | "Coaching Camps";

export interface GalleryCategoryOption {
  id: string;
  label: Exclude<GalleryCategory, "All">;
  isHidden?: boolean;
}

export const GALLERY_CATEGORIES: GalleryCategoryOption[] = [
  { id: "national-games", label: "National Games" },
  { id: "state-championships", label: "State Championships" },
  { id: "coaching-camps", label: "Coaching Camps" },
];

export interface GalleryPhoto {
  id: string;
  src: string;
  caption: string;
  credit: string;
  date: string;
  isHidden?: boolean;
}

export interface GalleryAlbum {
  id: string;
  category: Exclude<GalleryCategory, "All">;
  title: string;
  subtitle: string;
  location: string;
  year: string;
  cover: string;
  description: string;
  photos: GalleryPhoto[];
  isHidden?: boolean;
}

export const GALLERY_ALBUMS: GalleryAlbum[] = [
  {
    id: "national-games-2025",
    category: "National Games",
    title: "38th National Games · Dehradun 2025",
    subtitle: "National podium & Odisha squad",
    location: "Dehradun, Uttarakhand",
    year: "2025",
    cover: nationalGamesTeam,
    description:
      "Moments from the 38th National Games where Rourkela's Riya Thakur clinched Bronze in Women's Gunshu, putting Sundargarh District Wushu on the national podium.",
    photos: [
      {
        id: "ng-1",
        src: nationalGamesTeam,
        caption:
          "Odisha & Sundargarh Wushu contingent at the 38th National Games, Dehradun",
        credit: "38th National Games Squad",
        date: "Feb 2025",
      },
      {
        id: "ng-2",
        src: riyaMedal,
        caption:
          "Riya Thakur displaying her Women's Gunshu Bronze medal at the National Games",
        credit: "Original Power Club · Rourkela",
        date: "2025",
      },
      {
        id: "ng-3",
        src: wushuHero,
        caption: "Championship celebration following the Gunshu Taolu final",
        credit: "SDWA Archive",
        date: "2025",
      },
      {
        id: "ng-4",
        src: wushuAction,
        caption: "Airborne staff (Gunshu) form execution during competition warm-up",
        credit: "Taolu Showcase",
        date: "2025",
      },
    ],
  },
  {
    id: "state-championship-2024",
    category: "State Championships",
    title: "30th Odisha State Championship · Rourkela 2024",
    subtitle: "Home-turf state tournament",
    location: "Rourkela, Sundargarh",
    year: "2024",
    cover: stateTeam,
    description:
      "Hosted in Rourkela in July 2024, bringing districts across Odisha together for Junior & Senior state selections.",
    photos: [
      {
        id: "st-1",
        src: stateTeam,
        caption:
          "Sundargarh District contingent at the 30th Odisha State Wushu Championship",
        credit: "Rourkela Host Committee",
        date: "Jul 2024",
      },
      {
        id: "st-2",
        src: podiumTeam,
        caption: "Medalists on the state podium in Rourkela",
        credit: "WAO State Championship",
        date: "Jul 2024",
      },
      {
        id: "st-3",
        src: athleteMedalOne,
        caption: "Taolu medal presentation ceremony",
        credit: "SDWA Archive",
        date: "Jul 2024",
      },
      {
        id: "st-4",
        src: athleteMedalTwo,
        caption: "District medalists celebrating after finals",
        credit: "SDWA Archive",
        date: "Jul 2024",
      },
    ],
  },
  {
    id: "coaching-camps",
    category: "Coaching Camps",
    title: "District Self-Defence & Coaching Camps",
    subtitle: "Grassroots training across Sundargarh",
    location: "Rourkela · Sector-7 · Chhend · Rajgangpur",
    year: "2024–2026",
    cover: districtTeam,
    description:
      "Intensive Taolu weapon drills, Sanda sparring workshops, and school self-defence outreach camps run across Sundargarh dojos.",
    photos: [
      {
        id: "camp-1",
        src: districtTeam,
        caption: "Sundargarh District coaching camp squad",
        credit: "SDWA Training Camp",
        date: "2025",
      },
      {
        id: "camp-2",
        src: dojoPumas,
        caption: "PUMAS International Taolu & stance conditioning session",
        credit: "PUMAS International",
        date: "2025",
      },
      {
        id: "camp-3",
        src: dojoOriginalPower,
        caption: "Weapon drills and flexibility prep at Original Power Club",
        credit: "Original Power Club",
        date: "2025",
      },
      {
        id: "camp-4",
        src: wushuAction,
        caption: "High-intensity agility and combat conditioning",
        credit: "Sector-7 / Surabhi",
        date: "2026",
      },
    ],
  },
];

export interface GalleryVideo {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, "All">;
  duration: string;
  date: string;
  thumbnail: string;
  videoUrl: string;
  description: string;
  verified: boolean;
  isHidden?: boolean;
}

export const GALLERY_VIDEOS: GalleryVideo[] = [
  {
    id: "vid-gunshu-showcase",
    title: "Women's Gunshu Taolu Highlight — National Games Pathway",
    category: "National Games",
    duration: "02:18",
    date: "Feb 2025",
    thumbnail: riyaMedal,
    videoUrl: "https://www.wushuodisha.org",
    description:
      "Routine breakdown and podium highlights celebrating Rourkela athlete Riya Thakur's Bronze medal campaign at the 38th National Games.",
    verified: false,
  },
  {
    id: "vid-state-rourkela",
    title: "30th Odisha State Wushu Championship · Rourkela Highlights",
    category: "State Championships",
    duration: "03:45",
    date: "Jul 2024",
    thumbnail: stateTeam,
    videoUrl: "https://www.wushuodisha.org",
    description:
      "District march-past, Taolu weapon finals, and Sanda bouts recorded during Rourkela's hosting of the 30th State Championship.",
    verified: false,
  },
  {
    id: "vid-pumas-camp",
    title: "Taolu Nandu Jumps & Sanda Footwork Drill Session",
    category: "Coaching Camps",
    duration: "04:10",
    date: "Jan 2026",
    thumbnail: dojoPumas,
    videoUrl: "https://www.wushuodisha.org",
    description:
      "Training reel from Sundargarh coaching camps demonstrating stance transitions, staff control, and Sanda defensive timing.",
    verified: false,
  },
];

/* -------------------------------------------------------------------------- */
/* MANY: Achievements, Tier Medal Tally & Dynamic Stats                       */
/* -------------------------------------------------------------------------- */

export type AchievementCategory =
  | "All"
  | "National Games"
  | "Nationals"
  | "State & District";

export type AchievementTier = "International" | "National" | "State";

export interface AchievementCategoryOption {
  id: string;
  label: Exclude<AchievementCategory, "All">;
  isHidden?: boolean;
}

export const ACHIEVEMENT_CATEGORIES: AchievementCategoryOption[] = [
  { id: "national-games", label: "National Games" },
  { id: "nationals", label: "Nationals" },
  { id: "state-district", label: "State & District" },
];

export interface AchievementRecord {
  id: string;
  athlete: string;
  medal: "Gold" | "Silver" | "Bronze" | "Pioneer";
  event: string;
  discipline: string;
  year: string;
  category: Exclude<AchievementCategory, "All">;
  tier: AchievementTier;
  centre: string;
  club: string;
  coach: string;
  details: string;
  image: string;
  isHidden?: boolean;
}

export const ACHIEVEMENTS: AchievementRecord[] = [
  {
    id: "riya-ng-2025",
    athlete: "Riya Thakur",
    medal: "Bronze",
    event: "38th National Games · Dehradun",
    discipline: "Women's Taolu — Gunshu (Cudgel)",
    year: "2025",
    category: "National Games",
    tier: "National",
    centre: "Original Power Club, Rourkela",
    club: "Original Power Club, Rourkela",
    coach: "Coach Suranjan",
    details:
      "Won Bronze for Odisha in Women's Gunshu at the 38th National Games in Dehradun, marking a landmark national multi-sport podium for Sundargarh District Wushu.",
    image: riyaMedal,
  },
  {
    id: "riya-state-2024",
    athlete: "Riya Thakur",
    medal: "Gold",
    event: "30th Odisha State Wushu Championship · Rourkela",
    discipline: "Women's Taolu — Gunshu",
    year: "2024",
    category: "State & District",
    tier: "State",
    centre: "Original Power Club, Rourkela",
    club: "Original Power Club, Rourkela",
    coach: "Coach Suranjan",
    details:
      "Claimed Gold on home turf in Rourkela, qualifying for national duty and building momentum toward the 38th National Games.",
    image: riyaMedal,
  },
  {
    id: "samridhi-2024",
    athlete: "Samridhi",
    medal: "Bronze",
    event: "23rd Junior National Wushu Championship",
    discipline: "Junior National Wushu",
    year: "2024",
    category: "Nationals",
    tier: "National",
    centre: "Sundargarh District Contingent",
    club: "Sundargarh District Contingent",
    coach: "SDWA / WAO State Panel",
    details:
      "Secured a Bronze medal at the 23rd Junior National Wushu Championship 2024, continuing Sundargarh's streak of junior national podium finishes.",
    image: athleteMedalOne,
  },
  {
    id: "aditya-jena-2019",
    athlete: "Aditya Jena",
    medal: "Bronze",
    event: "18th Sub-Junior National Wushu Championship",
    discipline: "Sub-Junior National Wushu",
    year: "2019",
    category: "Nationals",
    tier: "National",
    centre: "Sundargarh District Contingent",
    club: "Sundargarh District Contingent",
    coach: "SDWA / WAO State Panel",
    details:
      "Earned Bronze at the 18th Sub-Junior National Wushu Championship 2019, demonstrating early grassroots strength across Sundargarh.",
    image: athleteMedalTwo,
  },
  {
    id: "pradyumna-behera-2018",
    athlete: "Pradyumna Behera",
    medal: "Silver",
    event: "16th Junior National Wushu Championship",
    discipline: "Junior National Wushu (Silver & Bronze)",
    year: "2018",
    category: "Nationals",
    tier: "National",
    centre: "Sundargarh District Contingent",
    club: "Sundargarh District Contingent",
    coach: "SDWA / WAO State Panel",
    details:
      "Double national medalist at the 16th Junior National Wushu Championship 2018, bringing home both Silver and Bronze medals for Odisha and Sundargarh.",
    image: podiumTeam,
  },
  {
    id: "sujan-rath-pioneer",
    athlete: "Sempai Sujan Kumar Rath",
    medal: "Pioneer",
    event: "National Wushu Championship (Taolu)",
    discipline: "Sundargarh's 1st National Taolu Medalist",
    year: "Foundational Era",
    category: "Nationals",
    tier: "National",
    centre: "PUMAS International, Rourkela",
    club: "PUMAS International, Rourkela",
    coach: "Chief Instructor & Pioneer",
    details:
      "Became Sundargarh District's first-ever National Taolu medalist and now trains athletes across three PUMAS International branches in Rourkela.",
    image: leadership,
  },
  {
    id: "deebyanshu-dhal-2026",
    athlete: "Deebyanshu Shekhar Dhal",
    medal: "Gold",
    event: "32nd Odisha State Wushu Championship · Jharsuguda",
    discipline: "State Wushu (Gold & Bronze)",
    year: "2026–27",
    category: "State & District",
    tier: "State",
    centre: "Sundargarh District Contingent",
    club: "Sundargarh District Contingent",
    coach: "SDWA / WAO State Panel",
    details:
      "Delivered a standout 2026–27 campaign at the 32nd Odisha State Wushu Championship in Jharsuguda, winning both Gold and Bronze medals.",
    image: districtTeam,
  },
];

export interface AchievementStats {
  totalCount: number;
  nationalGamesCount: number;
  nationalGamesSummary: string;
  nationalGamesSublabel: string;
  nationalsCount: number;
  nationalsSummary: string;
  stateCount: number;
  stateYearRange: string;
  stateMedalsSummary: string;
}

export interface TierMedalTally {
  tier: AchievementTier;
  gold: number;
  silver: number;
  bronze: number;
  pioneer: number;
  total: number;
}

const extractYearsFromLabel = (label: string): number[] => {
  const years: number[] = [];
  const fullMatch = label.match(/\b(19|20)\d{2}\b/g);
  if (fullMatch) {
    for (const m of fullMatch) {
      years.push(Number(m));
    }
  }
  const rangeMatch = label.match(/\b((?:19|20)\d{2})\s*[–-]\s*(\d{2})\b/);
  if (rangeMatch) {
    const centuryPrefix = rangeMatch[1].slice(0, 2);
    years.push(Number(`${centuryPrefix}${rangeMatch[2]}`));
  }
  return years;
};

export const getAchievementStats = (records: AchievementRecord[]): AchievementStats => {
  const nationalGames = records.filter((item) => item.category === "National Games");
  const nationals = records.filter((item) => item.category === "Nationals");
  const stateRecords = records.filter((item) => item.category === "State & District");

  const nationalGamesCount = nationalGames.length;
  const nationalGamesSummary =
    nationalGamesCount === 0
      ? "0 Medals"
      : nationalGamesCount === 1
        ? `1 ${nationalGames[0].medal}`
        : `${nationalGamesCount} Medals`;

  const nationalGamesYears = nationalGames.flatMap((r) => extractYearsFromLabel(r.year));
  const nationalGamesSublabel =
    nationalGamesYears.length > 0
      ? `${Math.max(...nationalGamesYears)} Dehradun`
      : nationalGamesCount > 0
        ? nationalGames[0].year
        : "No active records";

  const nationalsCount = nationals.length;
  const nationalsSummary = `${nationalsCount} ${nationalsCount === 1 ? "Honour" : "Honours"}`;

  const stateYears = stateRecords.flatMap((r) => extractYearsFromLabel(r.year));
  let stateYearRange = "—";
  if (stateYears.length > 0) {
    const minYear = Math.min(...stateYears);
    const maxYear = Math.max(...stateYears);
    stateYearRange =
      minYear === maxYear ? `${minYear}` : `${minYear}–${String(maxYear).slice(-2)}`;
  }

  const stateCount = stateRecords.length;
  const uniqueStateMedals = Array.from(new Set(stateRecords.map((r) => r.medal)));
  const stateMedalsSummary =
    stateCount === 0
      ? "0 Honours"
      : uniqueStateMedals.length <= 2
        ? `${stateCount} ${uniqueStateMedals.join(" & ")}`
        : `${stateCount} Honours`;

  return {
    totalCount: records.length,
    nationalGamesCount,
    nationalGamesSummary,
    nationalGamesSublabel,
    nationalsCount,
    nationalsSummary,
    stateCount,
    stateYearRange,
    stateMedalsSummary,
  };
};

export const getMedalTallyByTier = (records: AchievementRecord[]): TierMedalTally[] => {
  const tiers: AchievementTier[] = ["International", "National", "State"];
  return tiers
    .map((tier) => {
      const tierRecords = records.filter((r) => r.tier === tier);
      const gold = tierRecords.filter((r) => r.medal === "Gold").length;
      const silver = tierRecords.filter((r) => r.medal === "Silver").length;
      const bronze = tierRecords.filter((r) => r.medal === "Bronze").length;
      const pioneer = tierRecords.filter((r) => r.medal === "Pioneer").length;
      return {
        tier,
        gold,
        silver,
        bronze,
        pioneer,
        total: tierRecords.length,
      };
    })
    .filter((tally) => tally.total > 0);
};

/* -------------------------------------------------------------------------- */
/* MANY: News & Categories (news.*, newscategories.*)                         */
/* -------------------------------------------------------------------------- */

export type NewsCategory =
  | "All"
  | "Medals & Results"
  | "Championships"
  | "Official Circulars";

export interface NewsCategoryOption {
  id: string;
  label: Exclude<NewsCategory, "All">;
  isHidden?: boolean;
}

export const NEWS_CATEGORIES: NewsCategoryOption[] = [
  { id: "medals-results", label: "Medals & Results" },
  { id: "championships", label: "Championships" },
  { id: "official-circulars", label: "Official Circulars" },
];

export interface NewsArticle {
  id: string;
  date: string;
  category: Exclude<NewsCategory, "All">;
  tag: string;
  title: string;
  excerpt: string;
  body: string[];
  sourceNote: string;
  image: string;
  verified: boolean;
  isHidden?: boolean;
}

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: "aiu-dec-2026",
    date: "Dec 2026",
    category: "Championships",
    tag: "University Pathway",
    title: "AIU Inter-University Wushu Championship 2026 — Collegiate Pathway",
    excerpt:
      "Sundargarh collegiate athletes prepare for university selection trials leading into the December 2026 AIU Inter-University Wushu Championship.",
    body: [
      "The All India Inter-University (AIU) Wushu Championship in December 2026 represents a key national platform for college and university athletes trained across Rourkela and Sundargarh.",
      "Athletes enrolled in recognised universities across Odisha are advised to coordinate their WAI Athlete ID, university sports bonafide, and medical fitness records with their college sports officer and SDWA coaches ahead of inter-college selection.",
      "Performances at the AIU Inter-University level also open qualification routes for the Khelo India University Games.",
    ],
    sourceNote: "SDWA Collegiate Pathway Notice · Contingent results pending [VERIFY]",
    image: wushuAction,
    verified: false,
  },
  {
    id: "state-32-results-2026",
    date: "2026",
    category: "Medals & Results",
    tag: "32nd State Championship",
    title:
      "Deebyanshu Shekhar Dhal wins Gold & Bronze at 32nd Odisha State Championship",
    excerpt:
      "More than 400 athletes competed in Jharsuguda under WAO's online registration system, with Sundargarh clinching top podium spots.",
    body: [
      "The 32nd Odisha State Wushu Championship hosted in Jharsuguda brought together more than 400 Sub-Junior, Junior, and Senior athletes from across Odisha, with all entries processed through the Wushu Association of Odisha (WAO) online portal.",
      "Representing Sundargarh District, Deebyanshu Shekhar Dhal delivered a remarkable double-medal performance, winning both a Gold medal and a Bronze medal in the 2026–27 state cycle.",
      "SDWA congratulates all participating athletes, coaches, and National Referees who officiated at the championship.",
    ],
    sourceNote: "Verified 32nd State Championship Results · Jharsuguda",
    image: districtTeam,
    verified: true,
  },
  {
    id: "wao-byelaws-oct-2025",
    date: "02 Oct 2025",
    category: "Official Circulars",
    tag: "WAO Governance Circular",
    title: "WAO directs District Units to amend Bye-Laws ahead of 2027 Elections",
    excerpt:
      "Wushu Association of Odisha requested all affiliated district units, including Sundargarh, to align district bye-laws prior to the 2027 election cycle.",
    body: [
      "In an official directive issued on 02 October 2025, the Wushu Association of Odisha (WAO) instructed all affiliated district associations to review and amend their respective bye-laws to remain compliant with state and national sports governance norms.",
      "The amendments are required ahead of the 2027 district and state executive election cycle and govern club voting eligibility, athlete representation, and office-bearer tenure limits.",
      "Clubs and office-bearers in Sundargarh seeking the current SDWA roster or amendment status may contact the WAO Bhubaneswar Secretariat directly.",
    ],
    sourceNote: "WAO Official Circular · Bhubaneswar (02 Oct 2025)",
    image: associationPortrait,
    verified: true,
  },
  {
    id: "riya-national-games-2025",
    date: "11 Jul 2025",
    category: "Medals & Results",
    tag: "National Games Honour",
    title:
      "Rourkela's Riya Thakur wins Women's Gunshu Bronze at 38th National Games",
    excerpt:
      "Training at Original Power Club under Coach Suranjan, Riya Thakur secured Odisha's Gunshu bronze at the 38th National Games in Dehradun.",
    body: [
      "Rourkela athlete Riya Thakur brought national pride to Sundargarh District by winning the Bronze medal in Women's Gunshu (Taolu) at the 38th National Games held in Dehradun.",
      "A product of Original Power Club in Rourkela coached by Coach Suranjan, Riya previously captured Gold at the 30th Odisha State Wushu Championship hosted in Rourkela in July 2024.",
      "Her podium finish underscores the competitive standard of Taolu weapon training available in Sundargarh's local dojos.",
    ],
    sourceNote: "Times of India / 38th National Games Coverage",
    image: riyaMedal,
    verified: true,
  },
  {
    id: "state-30-rourkela-2024",
    date: "Jul 2024",
    category: "Championships",
    tag: "Rourkela Host",
    title: "30th Odisha State Wushu Championship successfully hosted in Rourkela",
    excerpt:
      "Rourkela hosted Odisha's premier state championship in July 2024, serving as the official selection gateway for the 2024 Junior Nationals.",
    body: [
      "Sundargarh District and Rourkela hosted the 30th Odisha State Wushu Championship in July 2024, welcoming contingents from districts across Odisha.",
      "The tournament served as the official selection trial for the 2024 Junior National Wushu Championship, where Sundargarh's Samridhi went on to earn a National Bronze medal.",
    ],
    sourceNote: "WAO / SDWA Championship Archive · Jul 2024",
    image: stateTeam,
    verified: true,
  },
];

/* -------------------------------------------------------------------------- */
/* MANY: FAQs (faqs.*)                                                        */
/* -------------------------------------------------------------------------- */

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  hasVerifyNote?: boolean;
  isHidden?: boolean;
}

export const FAQS: FaqItem[] = [
  {
    id: "taolu-vs-sanda",
    category: "Disciplines",
    question: "What is the difference between Taolu and Sanda in Wushu?",
    answer:
      "Taolu is the solo or choreographed forms discipline, where athletes perform barehand routines (Changquan, Nanquan, Taijiquan) and weapon routines (Gunshu, Jianshu, Daoshu, Qiangshu) judged on technique, balance, power, and difficulty. Sanda is full-contact Wushu combat (kickboxing with throws/takedowns) contested in weight categories on a raised Lei Tai or competition mat with protective gear.",
  },
  {
    id: "age-groups",
    category: "Categories",
    question: "What are the Sub-Junior, Junior, and Senior age groups?",
    answer:
      "Wushu competitions follow the Wushu Association of India (WAI) annual cut-off calendar: Sub-Junior typically covers ages 8–14, Junior covers ages 15–18, and Senior covers ages 18 and above (often up to 35–40 for Sanda depending on the event). Because exact birth-year cut-offs are updated in each championship circular, always verify your eligible age bracket on the official WAO/WAI circular before submitting entry.",
    hasVerifyNote: true,
  },
  {
    id: "trial-documents",
    category: "Trials & Registration",
    question: "Which documents are mandatory for District Selection Trials?",
    answer:
      "Athletes must carry: (1) Original Aadhaar Card and Birth Certificate (or Class X Board Certificate) for age verification, (2) a valid Medical Fitness Certificate signed by a Registered Medical Practitioner (MBBS), (3) a signed Parent/Guardian Indemnity & Waiver Form for athletes under 18, (4) Sundargarh domicile or school/college bonafide, and (5) active WAI Athlete Portal ID.",
  },
  {
    id: "qualification-pathway",
    category: "Pathway",
    question: "How does the State and National qualification pathway work?",
    answer:
      "Athletes train at an SDWA-affiliated club and compete in the Sundargarh District Selection Trials. Selected medalists represent Sundargarh at the Odisha State Wushu Championship organised by WAO (est. 1992). State gold medalists and camp qualifiers are nominated by WAO to represent Odisha at WAI National Championships, Khelo India Games, SGFI School Nationals, AIU Inter-University Championships, and the National Games.",
  },
  {
    id: "join-dojo",
    category: "Beginners",
    question: "How can beginners join a genuine Wushu dojo in Sundargarh?",
    answer:
      "Beginners can visit verified Rourkela training centres such as Original Power Club, PUMAS International (Chhend, Basanty Nagar, Sector-14), or Surabhi Sports Society / Martial Arts Academy (Sector-7 / Jhartarang), or connect with block hubs in Rajgangpur, Panposh, and Talasara. Always confirm that the club enters athletes into WAO-sanctioned championships and registers members on the WAI portal. Note: SAI SAG Sundargarh is an Archery-only centre and does not run a Wushu wing.",
  },
  {
    id: "verify-officials",
    category: "Governance",
    question: "Who can confirm official SDWA office-bearers and club affiliation?",
    answer:
      "While district secretariat contact lines are marked [VERIFY] pending formal gazetted update, the Wushu Association of Odisha (WAO) State Office in Bhubaneswar (B-24, Kanak Nagar, Unit-III, Bhubaneswar 751001 · +91 94370 22444 · wao2012@gmail.com) is the authoritative parent body that can confirm office-bearers and affiliation status.",
    hasVerifyNote: true,
  },
];

/* -------------------------------------------------------------------------- */
/* ONE: Contact Details (contact.*) & Location Map (map.*)                    */
/* MANY: Enquiry Topics (topics.*)                                            */
/* SENT BY VISITORS: Contact Messages (messages.*)                            */
/* -------------------------------------------------------------------------- */

export interface ClubDeskContact {
  id: string;
  title: string;
  subtitle: string;
  contactLine: string;
}

export interface ContactDetailsInfo {
  secretariatTitle: string;
  secretariatLocation: string;
  secretariatAddressStatus: string;
  primaryTrialsVenue: string;
  secretariatPhoneStatus: string;
  secretariatEmailStatus: string;
  secretariatVerified: boolean;
  waoTitle: string;
  waoSubtitle: string;
  waoAddress: string;
  waoPhones: { display: string; tel: string }[];
  waoEmail: string;
  waoWebsiteUrl: string;
  waoWebsiteLabel: string;
  clubDesksHeading: string;
  clubDesks: ClubDeskContact[];
  formTitle: string;
  formSubtitle: string;
  enquiryRecipientEmail: string;
  enquiryBackupEmail: string;
}

export const CONTACT_DETAILS: ContactDetailsInfo = {
  secretariatTitle: "SDWA District Secretariat",
  secretariatLocation: "Rourkela, Sundargarh",
  secretariatAddressStatus: "Secretariat Street Address: Pending confirmation",
  primaryTrialsVenue: "Primary Trials Venue: Sector-7 Community Centre, Rourkela",
  secretariatPhoneStatus: "Official Phone / WhatsApp: Pending confirmation",
  secretariatEmailStatus: "Official Email: Pending confirmation",
  secretariatVerified: false,
  waoTitle: "WAO State Office (Verified)",
  waoSubtitle: "Wushu Association of Odisha (Est. 1992)",
  waoAddress: "B-24, Kanak Nagar, Unit-III, Bhubaneswar 751001, Odisha",
  waoPhones: [
    { display: "+91 94370 22444", tel: "+919437022444" },
    { display: "+91 93370 67677", tel: "+919337067677" },
  ],
  waoEmail: "wao2012@gmail.com",
  waoWebsiteUrl: "https://www.wushuodisha.org",
  waoWebsiteLabel: "Visit Official WAO Website",
  clubDesksHeading: "Verified Rourkela Club Desks",
  clubDesks: [
    {
      id: "pumas-desk",
      title: "PUMAS International · Sempai Sujan Kumar Rath",
      subtitle: "Chhend · Basanty Nagar · Sector-14, Rourkela",
      contactLine: "+91-9937105403 · pumasrkl@gmail.com",
    },
    {
      id: "surabhi-desk",
      title: "Surabhi Sports Society · Sarat Kumar Das",
      subtitle: "Sector-7 / Jhartarang, Rourkela (National Referee & Judge)",
      contactLine: "+91-9438587785",
    },
  ],
  formTitle: "Block & Topic Enquiry Form",
  formSubtitle: "Route your enquiry directly by Sundargarh block and subject.",
  enquiryRecipientEmail: "pumasrkl@gmail.com",
  enquiryBackupEmail: "wao2012@gmail.com",
};

export interface LocationMapPin {
  id: string;
  title: string;
  description: string;
  isPrimary?: boolean;
}

export interface LocationMapInfo {
  title: string;
  primaryVenueSummary: string;
  latitude: string;
  longitude: string;
  googleMapsUrl: string;
  ctaLabel: string;
  pins: LocationMapPin[];
}

export const LOCATION_MAP: LocationMapInfo = {
  title: "Sundargarh District Map Pin",
  primaryVenueSummary: "Primary Trial Venue: Sector-7 Community Centre, Rourkela",
  latitude: "22.2492° N",
  longitude: "84.8536° E",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Sector+7+Community+Centre+Rourkela+Sundargarh+Odisha",
  ctaLabel: "Open in Maps",
  pins: [
    {
      id: "pin-rourkela",
      title: "Rourkela (HQ Pin)",
      description: "Sector-7 Community Centre · Original Power · PUMAS · Surabhi",
      isPrimary: true,
    },
    {
      id: "pin-rajgangpur",
      title: "Rajgangpur",
      description: "Dalmia Vidya Mandir School Hub",
    },
    {
      id: "pin-panposh",
      title: "Panposh",
      description: "Panposh Sub-Division Outreach Hub",
    },
    {
      id: "pin-talasara",
      title: "Talasara",
      description: "Talasara Rural & Tribal Scouting Hub",
    },
  ],
};

export interface EnquiryTopicOption {
  id: string;
  slug?: string;
  label: string;
  isHidden?: boolean;
}

export const ENQUIRY_TOPICS: EnquiryTopicOption[] = [
  { id: "dojo", slug: "dojo", label: "Training & Dojo Admission" },
  {
    id: "trials",
    slug: "trials",
    label: "District Selection Trials & Registration",
  },
  { id: "wai-portal", label: "WAI Athlete Portal & Age Verification" },
  { id: "verification", label: "Office-Bearer & Club Verification" },
  { id: "partnerships", label: "Partnerships & Sponsorships" },
  { id: "media", slug: "media", label: "Media, News & Official Circulars" },
];

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  block: string;
  topic: string;
  message: string;
  createdAt: string;
}
