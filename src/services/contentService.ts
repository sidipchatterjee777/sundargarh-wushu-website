import {
  ABOUT_INTRO,
  CORE_VALUES,
  VISION_MISSION,
} from "../data/about";
import { ACHIEVEMENTS_PAGE_COPY } from "../data/achievements";
import { ASSETS } from "../data/assets";
import { DOJO_PAGE_NOTES, DOJOS_PAGE_COPY } from "../data/dojos";
import { EVENTS_PAGE_COPY } from "../data/events";
import { FAQS_PAGE_COPY } from "../data/faqs";
import { GALLERY_PAGE_COPY } from "../data/gallery";
import {
  ACHIEVEMENT_SPOTLIGHT,
  HERO_BANNER,
  HOME_DISCIPLINES,
  HOME_DISPLAY_SETTINGS,
  HOME_SECTIONS_COPY,
} from "../data/home";
import { NEWS_PAGE_COPY } from "../data/news";
import { FOOTER_INFO, NEWS_TICKER_CONFIG, NOT_FOUND_COPY, TOPBAR_INFO } from "../data/shell";
import { CONTACT_DETAILS } from "../data/contact";
import type {
  AboutIntroInfo,
  AchievementCategory,
  AchievementCategoryOption,
  AchievementRecord,
  AchievementsPageCopy,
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
  DojosPageCopy,
  EventCategory,
  EventCategoryOption,
  EventItem,
  EventsPageCopy,
  FaqItem,
  FaqsPageCopy,
  FooterInfo,
  GalleryAlbum,
  GalleryCategory,
  GalleryCategoryOption,
  GalleryPageCopy,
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
  NewsPageCopy,
  NewsTickerConfig,
  NotFoundPageCopy,
  SandaWeightClass,
  TaoluEventGroup,
  TestimonialItem,
  TierMedalTally,
  TopbarInfo,
  TrialDocumentItem,
  VisionMissionInfo,
} from "../types/sdwa";
import { getAchievementStats, getMedalTallyByTier } from "../utils/achievements";
import {
  loadPublicCmsSnapshot,
  pickCmsOne,
  pickVisibleCmsList,
  resetPublicCmsCache,
} from "./cmsMapper";

export { getAchievementStats, getMedalTallyByTier, resetPublicCmsCache };
export type {
  AboutIntroInfo,
  AchievementCategory,
  AchievementCategoryOption,
  AchievementRecord,
  AchievementsPageCopy,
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
  DojosPageCopy,
  EventCategory,
  EventCategoryOption,
  EventItem,
  EventsPageCopy,
  FaqItem,
  FaqsPageCopy,
  FooterInfo,
  GalleryAlbum,
  GalleryCategory,
  GalleryCategoryOption,
  GalleryPageCopy,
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
  NewsPageCopy,
  NewsTickerConfig,
  NotFoundPageCopy,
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
  const cms = await loadPublicCmsSnapshot();
  return {
    emblem: ASSETS.emblem,
    topbarInfo: pickCmsOne(cms, "topbar", TOPBAR_INFO),
    newsTickerConfig: pickCmsOne(cms, "ticker", NEWS_TICKER_CONFIG),
    footerInfo: pickCmsOne(cms, "footer", FOOTER_INFO),
    contactDetails: pickCmsOne(cms, "contact", CONTACT_DETAILS),
    events: pickVisibleCmsList<EventItem>(cms, "events"),
    newsArticles: pickVisibleCmsList<NewsArticle>(cms, "news"),
  };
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
  const cms = await loadPublicCmsSnapshot();
  return {
    heroBanner: pickCmsOne(cms, "hero", HERO_BANNER),
    homeDisciplines: pickCmsOne(cms, "disciplines", HOME_DISCIPLINES),
    homeDisplaySettings: pickCmsOne(cms, "homedisplay", HOME_DISPLAY_SETTINGS),
    homeSections: HOME_SECTIONS_COPY,
    achievementSpotlight: pickCmsOne(cms, "spotlight", ACHIEVEMENT_SPOTLIGHT),
    achievements: pickVisibleCmsList<AchievementRecord>(cms, "achievements"),
    dojos: pickVisibleCmsList<DojoItem>(cms, "dojos"),
    newsArticles: pickVisibleCmsList<NewsArticle>(cms, "news"),
    galleryAlbums: pickVisibleCmsList<GalleryAlbum>(cms, "photos"),
    affiliations: pickVisibleCmsList<AffiliationItem>(cms, "affiliations"),
    corporatePartners: pickVisibleCmsList<CorporatePartner>(cms, "partners"),
    testimonials: pickVisibleCmsList<TestimonialItem>(cms, "testimonials"),
    events: pickVisibleCmsList<EventItem>(cms, "events"),
  };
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
  const cms = await loadPublicCmsSnapshot();
  return {
    aboutIntro: pickCmsOne(cms, "aboutintro", ABOUT_INTRO),
    visionMission: pickCmsOne(cms, "vision", VISION_MISSION),
    coreValues: pickCmsOne(cms, "values", CORE_VALUES),
    governancePathway: pickVisibleCmsList<GovernanceStep>(cms, "pathway"),
    members: pickVisibleCmsList<MemberItem>(cms, "members"),
    testimonials: pickVisibleCmsList<TestimonialItem>(cms, "testimonials"),
  };
}

export interface DojosContentData {
  backdropImage: string;
  pageCopy: DojosPageCopy;
  dojoLocalities: LocalityOption[];
  dojoPageNotes: DojoPageNotes;
  dojos: DojoItem[];
}

export async function getDojosContent(): Promise<DojosContentData> {
  const cms = await loadPublicCmsSnapshot();
  return {
    backdropImage: ASSETS.dojoPumas,
    pageCopy: DOJOS_PAGE_COPY,
    dojoLocalities: pickVisibleCmsList<LocalityOption>(cms, "localities"),
    dojoPageNotes: pickCmsOne(cms, "dojonotes", DOJO_PAGE_NOTES),
    dojos: pickVisibleCmsList<DojoItem>(cms, "dojos"),
  };
}

export interface EventsContentData {
  backdropImage: string;
  pageCopy: EventsPageCopy;
  eventCategories: EventCategoryOption[];
  events: EventItem[];
  taoluEvents: TaoluEventGroup[];
  sandaWeightClasses: SandaWeightClass[];
  trialDocuments: TrialDocumentItem[];
}

export async function getEventsContent(): Promise<EventsContentData> {
  const cms = await loadPublicCmsSnapshot();
  const subevents = pickVisibleCmsList<Record<string, unknown>>(cms, "subevents");
  return {
    backdropImage: ASSETS.wushuAction,
    pageCopy: EVENTS_PAGE_COPY,
    eventCategories: pickVisibleCmsList<EventCategoryOption>(cms, "eventcategories"),
    events: pickVisibleCmsList<EventItem>(cms, "events"),
    taoluEvents: subevents.filter((s) => s.subType === "taolu") as unknown as TaoluEventGroup[],
    sandaWeightClasses: subevents.filter(
      (s) => s.subType === "sanda",
    ) as unknown as SandaWeightClass[],
    trialDocuments: subevents.filter(
      (s) => s.subType === "doc",
    ) as unknown as TrialDocumentItem[],
  };
}

export interface GalleryContentData {
  backdropImage: string;
  pageCopy: GalleryPageCopy;
  galleryAlbums: GalleryAlbum[];
  galleryCategories: GalleryCategoryOption[];
  galleryVideos: GalleryVideo[];
}

export async function getGalleryContent(): Promise<GalleryContentData> {
  const cms = await loadPublicCmsSnapshot();
  return {
    backdropImage: ASSETS.podiumTeam,
    pageCopy: GALLERY_PAGE_COPY,
    galleryAlbums: pickVisibleCmsList<GalleryAlbum>(cms, "photos"),
    galleryCategories: pickVisibleCmsList<GalleryCategoryOption>(cms, "gallerycategories"),
    galleryVideos: pickVisibleCmsList<GalleryVideo>(cms, "videos"),
  };
}

export interface AchievementsContentData {
  backdropImage: string;
  pageCopy: AchievementsPageCopy;
  achievementCategories: AchievementCategoryOption[];
  achievementSpotlight: AchievementSpotlightInfo;
  achievements: AchievementRecord[];
}

export async function getAchievementsContent(): Promise<AchievementsContentData> {
  const cms = await loadPublicCmsSnapshot();
  return {
    backdropImage: ASSETS.nationalGamesTeam,
    pageCopy: ACHIEVEMENTS_PAGE_COPY,
    achievementCategories: pickVisibleCmsList<AchievementCategoryOption>(
      cms,
      "achievementcategories",
    ),
    achievementSpotlight: pickCmsOne(cms, "spotlight", ACHIEVEMENT_SPOTLIGHT),
    achievements: pickVisibleCmsList<AchievementRecord>(cms, "achievements"),
  };
}

export interface NewsContentData {
  backdropImage: string;
  pageCopy: NewsPageCopy;
  newsArticles: NewsArticle[];
  newsCategories: NewsCategoryOption[];
}

export async function getNewsContent(): Promise<NewsContentData> {
  const cms = await loadPublicCmsSnapshot();
  return {
    backdropImage: ASSETS.riyaMedal,
    pageCopy: NEWS_PAGE_COPY,
    newsArticles: pickVisibleCmsList<NewsArticle>(cms, "news"),
    newsCategories: pickVisibleCmsList<NewsCategoryOption>(cms, "newscategories"),
  };
}

export interface FaqsContentData {
  backdropImage: string;
  pageCopy: FaqsPageCopy;
  faqs: FaqItem[];
}

export async function getFaqsContent(): Promise<FaqsContentData> {
  const cms = await loadPublicCmsSnapshot();
  return {
    backdropImage: ASSETS.dojoOriginalPower,
    pageCopy: FAQS_PAGE_COPY,
    faqs: pickVisibleCmsList<FaqItem>(cms, "faqs"),
  };
}

export const DEFAULT_NOT_FOUND_COPY: NotFoundPageCopy = NOT_FOUND_COPY;

export async function getNotFoundContent(): Promise<NotFoundPageCopy> {
  return Promise.resolve(NOT_FOUND_COPY);
}
