import type {
  EventCategoryOption,
  EventItem,
  EventsPageCopy,
  SandaWeightClass,
  TaoluEventGroup,
  TrialDocumentItem,
} from "../types/sdwa";
import { ASSETS } from "./assets";

export const EVENT_CATEGORIES: EventCategoryOption[] = [
  { id: "district-trials", label: "District Trials" },
  { id: "state-championship", label: "State Championship" },
  { id: "national-pathway", label: "National Pathway" },
  { id: "coaching-camp", label: "Coaching Camp" },
];

export const EVENTS: EventItem[] = [
  {
    id: "district-trials-2027",
    category: "District Trials",
    tag: "Upcoming District Meet",
    date: "2027 Season",
    title: "Sundargarh District Wushu Championship & Selection Trials",
    location: "Sector-7 Community Centre, Rourkela, Sundargarh",
    summary:
      "Open to Sub-Junior, Junior, and Senior athletes from Rourkela, Rajgangpur, Panposh, Talasara, and affiliated school hubs. Medalists qualify for the Odisha State Selection Camp under WAO.",
    highlight:
      "Exact championship dates will be locked upon receipt of the official WAO / SDWA circular.",
    image: ASSETS.wushuAction,
    verified: false,
    isFeatured: true,
    kicker: "District Selection Notice",
    yearBadge: "2027",
    seasonLabel: "Season Trials · [VERIFY]",
    noticeBadgeLabel: "[VERIFY] Date Pending Circular",
    scheduleSummary: "Morning Weigh-In: 07:00 AM · Reporting & Document Check: 08:00 AM",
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
    image: ASSETS.wushuAction,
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
    image: ASSETS.dojoPumas,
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
    image: ASSETS.districtTeam,
    verified: false,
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
    image: ASSETS.stateTeam,
    verified: false,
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
    image: ASSETS.podiumTeam,
    verified: false,
  },
];

export const TAOLU_EVENTS: TaoluEventGroup[] = [
  {
    id: "taolu-barehand",
    eventId: "district-trials-2027",
    category: "Barehand Routines",
    events: ["Changquan (Long Fist)", "Nanquan (Southern Fist)", "Taijiquan (42 / 24 / Optional)"],
    notes: "Judged on quality of movement, difficulty (Nandu), and overall routine performance.",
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
    notes: "Athletes must bring WAI-compliant competition weapons checked at equipment inspection.",
  },
  {
    id: "taolu-long-weapons",
    eventId: "district-trials-2027",
    category: "Long Weapons",
    events: ["Gunshu (Cudgel / Staff)", "Qiangshu (Spear)", "Nangun (Southern Staff)"],
    notes: "Sundargarh's flagship National Games bronze discipline (Women's Gunshu — Riya Thakur).",
  },
  {
    id: "taolu-traditional-duilian",
    eventId: "district-trials-2027",
    category: "Traditional & Duilian",
    events: ["Traditional Barehand & Weapons", "Duilian (Choreographed Sparring Set)"],
    notes: "Conducted subject to district entry count and WAO circular schedule.",
  },
];

export const SANDA_WEIGHT_CLASSES: SandaWeightClass[] = [
  {
    id: "sanda-sub-junior",
    eventId: "district-trials-2027",
    division: "Sub-Junior (Boys & Girls)",
    weights: "Under 24 kg · 28 kg · 32 kg · 36 kg · 40 kg · 44 kg · 48 kg · 52 kg · +52 kg",
    gear: "Headgear, chest protector, groin guard, shin/instep guards, mouthguard, and 8oz/10oz gloves.",
  },
  {
    id: "sanda-junior",
    eventId: "district-trials-2027",
    division: "Junior (Boys & Girls)",
    weights:
      "48 kg · 52 kg · 56 kg · 60 kg · 65 kg · 70 kg · 75 kg · 80 kg (Boys) / 48–60 kg (Girls)",
    gear: "Full WAI-approved protective kit mandatory; two 2-minute rounds (best of 3).",
  },
  {
    id: "sanda-senior",
    eventId: "district-trials-2027",
    division: "Senior (Men & Women)",
    weights:
      "48 kg · 52 kg · 56 kg · 60 kg · 65 kg · 70 kg · 75 kg · 80 kg · 85 kg · 90 kg · +90 kg",
    gear: "Standard IWUF/WAI Sanda ring/mat rules; platform push-out, takedown, and clean strike scoring.",
  },
];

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

export const EVENTS_PAGE_COPY: EventsPageCopy = {
  header: {
    kicker: "District Selections · State Championships · National Pathways",
    title: "Events &",
    accentWord: "Selection Trials",
    description:
      "Upcoming Sundargarh District Championship & Selection Trials at Sector-7 Community Centre, Rourkela, sub-event technical regulations, read-only season calendar, and recent milestones.",
    currentPage: "Events & Trials",
  },
  loadingLabel: "Loading events and selection trials...",
  errorLabel: "Unable to load events.",
  featuredBannerDefaults: {
    kicker: "District Selection Notice",
    noticeBadgeLabel: "[VERIFY]",
    ctaTitle: "Register Athlete Interest",
    ctaDescription:
      "Submit athlete block, age group, and Taolu/Sanda preference ahead of weigh-in.",
    ctaLabel: "Register Interest",
    secondaryCtaLabel: "Trial Eligibility FAQs",
  },
  calendar: {
    kicker: "Synced Automatically With SDWA Events",
    heading: "District & State Events Calendar",
    previousMonthAriaLabel: "Previous month",
    nextMonthAriaLabel: "Next month",
    scheduledOnPrefix: "Scheduled on",
    eventsInPrefix: "Events in",
    showAllMonthLabel: "Show All Month",
    emptyStatePrefix: "No SDWA championship or trial dates scheduled for",
    emptyStateSuffix: ". Select a highlighted month chip above to view official meets.",
  },
  regulations: {
    kicker: "Sub-Event Divisions & Compliance",
    heading: "Trial Sub-Events & Documentation",
    tabsAriaLabel: "Sub-event tabs",
    taoluTabLabel: "Taolu (Forms & Weapons)",
    sandaTabLabel: "Sanda (Combat & Weights)",
    docsTabLabel: "Weigh-In, Medical & Waivers",
    sandaWeightsHeading: "Standard Weight Classes",
    sandaEquipmentLabel: "Equipment & Format:",
    sandaCircularNote:
      "Final weight-class brackets follow the WAO / WAI competition circular published for the current season.",
    mandatoryBadgeLabel: "Mandatory",
  },
  milestones: {
    kicker: "State, Collegiate & Camp Calendar",
    headingPrefix: "Key Championship",
    headingAccent: "Milestones",
    ctaLabel: "View Athlete Medalists",
    filterAriaLabel: "Filter events by category",
    allTabLabel: "All",
    galleryCtaLabel: "Gallery",
  },
};
