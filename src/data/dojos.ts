import type { DojoItem, DojoPageNotes, LocalityOption } from "../types/sdwa";
import { ASSETS } from "./assets";

export const DOJO_LOCALITIES: LocalityOption[] = [
  { id: "rourkela", label: "Rourkela", dojoBlock: "Rourkela", isDojoFilter: true },
  { id: "rajgangpur", label: "Rajgangpur", dojoBlock: "Rajgangpur", isDojoFilter: true },
  { id: "panposh", label: "Panposh", dojoBlock: "Panposh", isDojoFilter: true },
  { id: "talasara", label: "Talasara", dojoBlock: "Talasara", isDojoFilter: true },
  { id: "other-block", label: "Other Sundargarh Block", isDojoFilter: false },
];

export const DOJOS: DojoItem[] = [
  {
    id: "original-power-club",
    name: "Original Power Club",
    block: "Rourkela",
    subArea: "Rourkela Civic Core",
    coach: "Coach Suranjan",
    coachCredential: "Coach of 38th National Games Medalist Riya Thakur",
    disciplines: ["Taolu (Gunshu & Changquan)", "Sanda", "Athletic Conditioning"],
    schedule: "Morning & Evening batches · Contact details coming soon",
    verified: false,
    description:
      "Home training club of 38th National Games Women's Gunshu Bronze medalist Riya Thakur. Emphasises competition-grade Taolu forms, weapon routines, and championship preparation.",
    image: ASSETS.dojoOriginalPower,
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
    disciplines: ["Taolu Forms & Weapons", "Sanda Combat", "Youth Foundation"],
    schedule: "3 Active Rourkela Branches · Evening Training",
    verified: false,
    description:
      "Multi-branch Wushu academy operating across Chhend, Basanty Nagar, and Sector-14 in Rourkela under Sempai Sujan Kumar Rath, mentoring sub-junior, junior, and senior athletes.",
    image: ASSETS.dojoPumas,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Chhend+Colony+Rourkela+Odisha",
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
    disciplines: ["Sanda Sparring", "Taolu", "Competition Rules & Judging"],
    schedule: "Daily Technical & Sparring Sessions",
    verified: false,
    description:
      "Guided by National Referee & Judge Sarat Kumar Das, preparing athletes across Sector-7 and Jhartarang with strict adherence to IWUF/WAI scoring and combat regulations.",
    image: ASSETS.dojoSurabhi,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Sector+7+Rourkela+Sundargarh+Odisha",
    coordinates: { lat: 22.2492, lng: 84.8536 },
  },
  {
    id: "sector-6-conditioning",
    name: "Sector-6 Wushu & Conditioning",
    block: "Rourkela",
    subArea: "Sector-6, Rourkela",
    coach: "Coach Jitendra Kumar",
    coachCredential: "Block & Conditioning Coach",
    disciplines: ["Sanda Conditioning", "Agility & Core", "Beginner Fundamentals"],
    schedule: "Morning & Evening Slots (Contact details coming soon)",
    verified: false,
    description:
      "Neighborhood conditioning and Wushu fundamentals centre in Sector-6 focusing on endurance, pad work, and district trial readiness.",
    image: ASSETS.wushuHero,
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
    image: ASSETS.stateTeam,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Dalmia+Vidya+Mandir+Rajgangpur+Odisha",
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
    image: ASSETS.districtTeam,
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
    image: ASSETS.podiumTeam,
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Talsara+Sundargarh+Odisha",
    coordinates: { lat: 22.3412, lng: 84.0856 },
  },
];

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
