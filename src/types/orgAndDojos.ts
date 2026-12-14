import type { IconName } from "../components/Icons";

export interface AboutIntroInfo {
  pageKicker: string;
  pageTitle: string;
  pageAccentWord: string;
  pageDescription: string;
  pageBackdropImage: string;
  storyKicker: string;
  storyHeadingPrefix: string;
  storyHeadingAccent: string;
  storyHeadingSuffix: string;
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
  testimonialsKicker: string;
  testimonialsHeadingPrefix: string;
  testimonialsHeadingAccent: string;
}

export interface VisionMissionInfo {
  visionTitle: string;
  visionStatement: string;
  missionTitle: string;
  missionStatement: string;
}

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

export interface GovernanceStep {
  stage: string;
  abbr: string;
  title: string;
  description: string;
  isHidden?: boolean;
}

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

export type DojoBlock = "All" | "Rourkela" | "Rajgangpur" | "Panposh" | "Talasara";

export interface LocalityOption {
  id: string;
  label: string;
  dojoBlock?: Exclude<DojoBlock, "All">;
  isDojoFilter: boolean;
  isHidden?: boolean;
}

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
