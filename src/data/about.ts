import type {
  AboutIntroInfo,
  CoreValuesInfo,
  GovernanceStep,
  MemberItem,
  VisionMissionInfo,
} from "../types/sdwa";
import { ASSETS } from "./assets";

export const ABOUT_INTRO: AboutIntroInfo = {
  pageKicker: "Affiliated to Wushu Association of Odisha · Est. 1992",
  pageTitle: "About Sundargarh",
  pageAccentWord: "Wushu Association",
  pageDescription:
    "Building disciplined Taolu and Sanda athletes across Rourkela, Rajgangpur, Panposh, and Talasara through transparent district governance and WAI-certified coaching.",
  pageBackdropImage: ASSETS.stateTeam,
  storyKicker: "Our Story & Mission",
  storyHeadingPrefix: "From steel-city mats to",
  storyHeadingAccent: "National Games",
  storyHeadingSuffix: "honours",
  storyParagraph:
    "The Sundargarh District Wushu Association (SDWA) serves as the official district-level unit of the Wushu Association of Odisha (WAO, established in 1992). From pioneering Taolu breakthroughs by Sempai Sujan Kumar Rath to hosting the 23rd and 30th Odisha State Wushu Championships in Rourkela and celebrating Riya Thakur's Women's Gunshu Bronze at the 38th National Games in Dehradun (2025), Sundargarh stands among Odisha's most resilient Wushu hubs.",
  image: ASSETS.districtTeam,
  imageAlt: "Sundargarh District Wushu Association athletes and coaches",
  imageKicker: "Odisha State Pathway",
  imageCaption: "Sundargarh District Contingent · Rourkela & Block Hubs",
  pathwayKicker: "Recognition & Affiliation Chain",
  pathwayHeadingPrefix: "Governance",
  pathwayHeadingAccent: "Pathway",
  pathwayDescription:
    "WAO → WAI → IWUF / MYAS / Khelo India / SGFI / AIU. Every registered district trialist enters an officially recognised national and international competition structure.",
  executiveKicker: "District Office-Bearers",
  executiveHeadingPrefix: "Executive",
  executiveHeadingAccent: "Committee",
  executiveNoticeTitle: "Official District Office-Bearer Confirmation Notice",
  executiveNoticeBody:
    "Following WAO's October 2025 circular directing district units to amend bye-laws ahead of the 2027 elections, exact names for the Sundargarh District President and General Secretary are marked [VERIFY] until published by WAO Bhubaneswar.",
  technicalKicker: "Technical Leadership & Coaching Faculty",
  technicalHeadingPrefix: "Technical",
  technicalHeadingAccent: "Coaches & Referees",
  testimonialsKicker: "Community Endorsements",
  testimonialsHeadingPrefix: "Athletes, Parents &",
  testimonialsHeadingAccent: "Coaches",
};

export const VISION_MISSION: VisionMissionInfo = {
  visionTitle: "District Vision",
  visionStatement:
    "Establish Sundargarh as Odisha's benchmark grassroots-to-podium Wushu ecosystem across Rourkela, Rajgangpur, Panposh, and Talasara.",
  missionTitle: "Threefold Mission",
  missionStatement:
    "Our mission is threefold: expand grassroots self-defence and Wushu literacy into every block, enforce fair WAI/IWUF technical officiating at District Selection Trials, and support athletes along state, university, school, and national pathways.",
};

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
    description: "State Championships, state camps, and official squad selection for Odisha.",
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
    verified: false,
    reportsTo: "General Secretary",
    highlight:
      "Pioneer Taolu medalist for Sundargarh at the National level; leads three Rourkela training branches.",
    image: ASSETS.portraitPlaceholder,
  },
  {
    id: "tech-sarat-das",
    category: "Technical",
    name: "Sarat Kumar Das",
    role: "National Referee & Judge",
    club: "Surabhi Sports Society / Martial Arts Academy",
    location: "Sector-7 / Jhartarang (Rourkela)",
    verified: false,
    reportsTo: "General Secretary",
    highlight:
      "Certified WAI National Referee & Judge overseeing technical scoring, rules compliance, and district officiating.",
    image: ASSETS.portraitPlaceholder,
  },
  {
    id: "tech-coach-suranjan",
    category: "Technical",
    name: "Coach Suranjan",
    role: "Head Coach · Taolu & Sanda",
    club: "Original Power Club",
    location: "Rourkela",
    verified: false,
    reportsTo: "General Secretary",
    highlight:
      "Credited in Times of India reporting as coach of 38th National Games Bronze medalist Riya Thakur.",
    image: ASSETS.portraitPlaceholder,
  },
  {
    id: "tech-jitendra-kumar",
    category: "Technical",
    name: "Coach Jitendra Kumar",
    role: "Wushu & Conditioning Coach",
    club: "Sector-6 Wushu & Conditioning",
    location: "Sector-6, Rourkela",
    verified: false,
    reportsTo: "General Secretary",
    highlight:
      "Focuses on Sanda conditioning, footwork, and youth strength preparation in Sector-6.",
    image: ASSETS.portraitPlaceholder,
  },
];
