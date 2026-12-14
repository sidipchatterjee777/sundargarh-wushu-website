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
  isHidden?: boolean;
  isFeatured?: boolean;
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

export interface TaoluEventGroup {
  id: string;
  eventId: string;
  category: string;
  events: string[];
  notes: string;
  isHidden?: boolean;
}

export interface SandaWeightClass {
  id: string;
  eventId: string;
  division: string;
  weights: string;
  gear: string;
  isHidden?: boolean;
}

export interface TrialDocumentItem {
  id: string;
  eventId: string;
  title: string;
  detail: string;
  mandatory: boolean;
  isHidden?: boolean;
}

export type GalleryCategory = "All" | "National Games" | "State Championships" | "Coaching Camps";

export interface GalleryCategoryOption {
  id: string;
  label: Exclude<GalleryCategory, "All">;
  isHidden?: boolean;
}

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

export type AchievementCategory = "All" | "National Games" | "Nationals" | "State & District";
export type AchievementTier = "International" | "National" | "State";

export interface AchievementCategoryOption {
  id: string;
  label: Exclude<AchievementCategory, "All">;
  isHidden?: boolean;
}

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

export type NewsCategory = "All" | "Medals & Results" | "Championships" | "Official Circulars";

export interface NewsCategoryOption {
  id: string;
  label: Exclude<NewsCategory, "All">;
  isHidden?: boolean;
}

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

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  hasVerifyNote?: boolean;
  isHidden?: boolean;
}
