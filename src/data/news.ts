import type { NewsArticle, NewsCategoryOption, NewsPageCopy } from "../types/sdwa";
import { ASSETS } from "./assets";

export const NEWS_CATEGORIES: NewsCategoryOption[] = [
  { id: "medals-results", label: "Medals & Results" },
  { id: "championships", label: "Championships" },
  { id: "official-circulars", label: "Official Circulars" },
];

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
    image: ASSETS.wushuAction,
    verified: false,
  },
  {
    id: "state-32-results-2026",
    date: "2026",
    category: "Medals & Results",
    tag: "32nd State Championship",
    title: "Deebyanshu Shekhar Dhal wins Gold & Bronze at 32nd Odisha State Championship",
    excerpt:
      "More than 400 athletes competed in Jharsuguda under WAO's online registration system, with Sundargarh clinching top podium spots.",
    body: [
      "The 32nd Odisha State Wushu Championship hosted in Jharsuguda brought together more than 400 Sub-Junior, Junior, and Senior athletes from across Odisha, with all entries processed through the Wushu Association of Odisha (WAO) online portal.",
      "Representing Sundargarh District, Deebyanshu Shekhar Dhal delivered a remarkable double-medal performance, winning both a Gold medal and a Bronze medal in the 2026–27 state cycle.",
      "SDWA congratulates all participating athletes, coaches, and National Referees who officiated at the championship.",
    ],
    sourceNote: "32nd State Championship Results · Jharsuguda [VERIFY]",
    image: ASSETS.districtTeam,
    verified: false,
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
    image: ASSETS.wushuHero,
    verified: false,
  },
  {
    id: "riya-national-games-2025",
    date: "11 Jul 2025",
    category: "Medals & Results",
    tag: "National Games Honour",
    title: "Rourkela's Riya Thakur wins Women's Gunshu Bronze at 38th National Games",
    excerpt:
      "Training at Original Power Club under Coach Suranjan, Riya Thakur secured Odisha's Gunshu bronze at the 38th National Games in Dehradun.",
    body: [
      "Rourkela athlete Riya Thakur brought national pride to Sundargarh District by winning the Bronze medal in Women's Gunshu (Taolu) at the 38th National Games held in Dehradun.",
      "A product of Original Power Club in Rourkela coached by Coach Suranjan, Riya previously captured Gold at the 30th Odisha State Wushu Championship hosted in Rourkela in July 2024.",
      "Her podium finish underscores the competitive standard of Taolu weapon training available in Sundargarh's local dojos.",
    ],
    sourceNote: "Times of India / 38th National Games Coverage",
    image: ASSETS.riyaMedal,
    verified: false,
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
      "The tournament served as the official selection trial for the 2024 Junior National Wushu Championship, where a Sundargarh Junior athlete went on to earn a National Bronze medal.",
    ],
    sourceNote: "WAO / SDWA Championship Archive · Jul 2024",
    image: ASSETS.stateTeam,
    verified: false,
  },
];

export const NEWS_PAGE_COPY: NewsPageCopy = {
  header: {
    kicker: "Press Highlights · Results · WAO Circulars",
    title: "News &",
    accentWord: "Official Circulars",
    description:
      "Chronological updates from Sundargarh District Wushu Association, Odisha State Championships, National Games coverage, and WAO governance directives.",
    currentPage: "News",
  },
  loadingLabel: "Loading news and circulars...",
  errorLabel: "Unable to load news updates.",
  filterAriaLabel: "Filter news and circulars",
  allTabLabel: "All",
  countPrefix: "Chronological feed ·",
  itemSingular: "item",
  itemPlural: "items",
  readFullLabel: "Read Full",
  newsroomHeading: "Newsroom & Official Circulars",
  newsroomDescription:
    "Looking for an official tournament circular or press verification from WAO? Reach out via our Contact Secretariat page.",
  newsroomCtaLabel: "Press & Circular Desk",
  modalCloseAriaLabel: "Close article",
  modalCloseButtonLabel: "Close Article",
};
