import {
  ABOUT_INTRO,
  CORE_VALUES,
  GOVERNANCE_PATHWAY,
  MEMBERS,
  VISION_MISSION,
} from "../data/about";
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS } from "../data/achievements";
import { ASSETS } from "../data/assets";
import { CONTACT_DETAILS } from "../data/contact";
import { DOJO_LOCALITIES, DOJO_PAGE_NOTES, DOJOS } from "../data/dojos";
import {
  EVENT_CATEGORIES,
  EVENTS,
  SANDA_WEIGHT_CLASSES,
  TAOLU_EVENTS,
  TRIAL_DOCUMENTS,
} from "../data/events";
import { FAQS } from "../data/faqs";
import { GALLERY_ALBUMS, GALLERY_CATEGORIES, GALLERY_VIDEOS } from "../data/gallery";
import {
  ACHIEVEMENT_SPOTLIGHT,
  AFFILIATIONS,
  CORPORATE_PARTNERS,
  HERO_BANNER,
  HOME_DISCIPLINES,
  HOME_DISPLAY_SETTINGS,
  HOME_SECTIONS_COPY,
  TESTIMONIALS,
} from "../data/home";
import { NEWS_ARTICLES, NEWS_CATEGORIES } from "../data/news";
import { FOOTER_INFO, NEWS_TICKER_CONFIG, TOPBAR_INFO } from "../data/shell";
import type {
  AboutIntroInfo,
  AchievementCategory,
  AchievementCategoryOption,
  AchievementRecord,
  AchievementSpotlightInfo,
  AchievementStats,
  AchievementTier,
  AffiliationItem,
  ContactDetailsInfo,
  CoreValuesInfo,
  CorporatePartner,
  DojoBlock,
  DojoItem,
  DojoPageNotes,
  EventCategory,
  EventCategoryOption,
  EventItem,
  FaqItem,
  FooterInfo,
  GalleryAlbum,
  GalleryCategory,
  GalleryCategoryOption,
  GalleryVideo,
  GovernanceStep,
  HeroBannerInfo,
  HomeDisciplinesOverview,
  HomeDisplaySettings,
  HomeSectionsCopy,
  LocalityOption,
  MemberItem,
  NewsArticle,
  NewsCategory,
  NewsCategoryOption,
  NewsTickerConfig,
  SandaWeightClass,
  TaoluEventGroup,
  TestimonialItem,
  TierMedalTally,
  TopbarInfo,
  TrialDocumentItem,
  VisionMissionInfo,
} from "../types/sdwa";
import { getAchievementStats, getMedalTallyByTier } from "../utils/achievements";

export { getAchievementStats, getMedalTallyByTier };
export type {
  AboutIntroInfo,
  AchievementCategory,
  AchievementCategoryOption,
  AchievementRecord,
  AchievementSpotlightInfo,
  AchievementStats,
  AchievementTier,
  AffiliationItem,
  ContactDetailsInfo,
  CoreValuesInfo,
  CorporatePartner,
  DojoBlock,
  DojoItem,
  DojoPageNotes,
  EventCategory,
  EventCategoryOption,
  EventItem,
  FaqItem,
  FooterInfo,
  GalleryAlbum,
  GalleryCategory,
  GalleryCategoryOption,
  GalleryVideo,
  GovernanceStep,
  HeroBannerInfo,
  HomeDisciplinesOverview,
  HomeDisplaySettings,
  HomeSectionsCopy,
  LocalityOption,
  MemberItem,
  NewsArticle,
  NewsCategory,
  NewsCategoryOption,
  NewsTickerConfig,
  SandaWeightClass,
  TaoluEventGroup,
  TestimonialItem,
  TierMedalTally,
  TopbarInfo,
  TrialDocumentItem,
  VisionMissionInfo,
};

export interface ShellContentData {
  emblem: string;
  topbarInfo: TopbarInfo;
  newsTickerConfig: NewsTickerConfig;
  footerInfo: FooterInfo;
  contactDetails: ContactDetailsInfo;
  events: EventItem[];
  newsArticles: NewsArticle[];
}

export async function getShellContent(): Promise<ShellContentData> {
  return Promise.resolve({
    emblem: ASSETS.emblem,
    topbarInfo: TOPBAR_INFO,
    newsTickerConfig: NEWS_TICKER_CONFIG,
    footerInfo: FOOTER_INFO,
    contactDetails: CONTACT_DETAILS,
    events: EVENTS,
    newsArticles: NEWS_ARTICLES,
  });
}

export interface HomeContentData {
  heroBanner: HeroBannerInfo;
  homeDisciplines: HomeDisciplinesOverview;
  homeDisplaySettings: HomeDisplaySettings;
  homeSections: HomeSectionsCopy;
  achievementSpotlight: AchievementSpotlightInfo;
  achievements: AchievementRecord[];
  dojos: DojoItem[];
  newsArticles: NewsArticle[];
  galleryAlbums: GalleryAlbum[];
  affiliations: AffiliationItem[];
  corporatePartners: CorporatePartner[];
  testimonials: TestimonialItem[];
  events: EventItem[];
}

export async function getHomeContent(): Promise<HomeContentData> {
  return Promise.resolve({
    heroBanner: HERO_BANNER,
    homeDisciplines: HOME_DISCIPLINES,
    homeDisplaySettings: HOME_DISPLAY_SETTINGS,
    homeSections: HOME_SECTIONS_COPY,
    achievementSpotlight: ACHIEVEMENT_SPOTLIGHT,
    achievements: ACHIEVEMENTS,
    dojos: DOJOS,
    newsArticles: NEWS_ARTICLES,
    galleryAlbums: GALLERY_ALBUMS,
    affiliations: AFFILIATIONS,
    corporatePartners: CORPORATE_PARTNERS,
    testimonials: TESTIMONIALS,
    events: EVENTS,
  });
}

export interface AboutContentData {
  aboutIntro: AboutIntroInfo;
  visionMission: VisionMissionInfo;
  coreValues: CoreValuesInfo;
  governancePathway: GovernanceStep[];
  members: MemberItem[];
  testimonials: TestimonialItem[];
}

export async function getAboutContent(): Promise<AboutContentData> {
  return Promise.resolve({
    aboutIntro: ABOUT_INTRO,
    visionMission: VISION_MISSION,
    coreValues: CORE_VALUES,
    governancePathway: GOVERNANCE_PATHWAY,
    members: MEMBERS,
    testimonials: TESTIMONIALS,
  });
}

export interface DojosContentData {
  backdropImage: string;
  dojoLocalities: LocalityOption[];
  dojoPageNotes: DojoPageNotes;
  dojos: DojoItem[];
}

export async function getDojosContent(): Promise<DojosContentData> {
  return Promise.resolve({
    backdropImage: ASSETS.dojoPumas,
    dojoLocalities: DOJO_LOCALITIES,
    dojoPageNotes: DOJO_PAGE_NOTES,
    dojos: DOJOS,
  });
}

export interface EventsContentData {
  backdropImage: string;
  eventCategories: EventCategoryOption[];
  events: EventItem[];
  taoluEvents: TaoluEventGroup[];
  sandaWeightClasses: SandaWeightClass[];
  trialDocuments: TrialDocumentItem[];
}

export async function getEventsContent(): Promise<EventsContentData> {
  return Promise.resolve({
    backdropImage: ASSETS.wushuAction,
    eventCategories: EVENT_CATEGORIES,
    events: EVENTS,
    taoluEvents: TAOLU_EVENTS,
    sandaWeightClasses: SANDA_WEIGHT_CLASSES,
    trialDocuments: TRIAL_DOCUMENTS,
  });
}

export interface GalleryContentData {
  backdropImage: string;
  galleryAlbums: GalleryAlbum[];
  galleryCategories: GalleryCategoryOption[];
  galleryVideos: GalleryVideo[];
}

export async function getGalleryContent(): Promise<GalleryContentData> {
  return Promise.resolve({
    backdropImage: ASSETS.podiumTeam,
    galleryAlbums: GALLERY_ALBUMS,
    galleryCategories: GALLERY_CATEGORIES,
    galleryVideos: GALLERY_VIDEOS,
  });
}

export interface AchievementsContentData {
  backdropImage: string;
  achievementCategories: AchievementCategoryOption[];
  achievementSpotlight: AchievementSpotlightInfo;
  achievements: AchievementRecord[];
}

export async function getAchievementsContent(): Promise<AchievementsContentData> {
  return Promise.resolve({
    backdropImage: ASSETS.nationalGamesTeam,
    achievementCategories: ACHIEVEMENT_CATEGORIES,
    achievementSpotlight: ACHIEVEMENT_SPOTLIGHT,
    achievements: ACHIEVEMENTS,
  });
}

export interface NewsContentData {
  backdropImage: string;
  newsArticles: NewsArticle[];
  newsCategories: NewsCategoryOption[];
}

export async function getNewsContent(): Promise<NewsContentData> {
  return Promise.resolve({
    backdropImage: ASSETS.riyaMedal,
    newsArticles: NEWS_ARTICLES,
    newsCategories: NEWS_CATEGORIES,
  });
}

export interface FaqsContentData {
  backdropImage: string;
  faqs: FaqItem[];
}

export async function getFaqsContent(): Promise<FaqsContentData> {
  return Promise.resolve({
    backdropImage: ASSETS.dojoOriginalPower,
    faqs: FAQS,
  });
}
