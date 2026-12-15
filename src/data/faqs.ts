import type { FaqItem, FaqsPageCopy } from "../types/sdwa";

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
      "Beginners can visit Rourkela training centres such as Original Power Club, PUMAS International (Chhend, Basanty Nagar, Sector-14), or Surabhi Sports Society / Martial Arts Academy (Sector-7 / Jhartarang), or connect with block hubs in Rajgangpur, Panposh, and Talasara. Always confirm that the club enters athletes into WAO-sanctioned championships and registers members on the WAI portal. Note: SAI SAG Sundargarh is an Archery-only centre and does not run a Wushu wing.",
  },
  {
    id: "verify-officials",
    category: "Governance",
    question: "Who can confirm official SDWA office-bearers and club affiliation?",
    answer:
      "While district secretariat contact lines are marked [VERIFY] pending formal gazetted update, the Wushu Association of Odisha (WAO) State Office in Bhubaneswar (B-24, Kanak Nagar, Unit-III, Bhubaneswar 751001 · wushuodisha.org · Contact details coming soon [VERIFY]) is the authoritative parent body that can confirm office-bearers and affiliation status.",
    hasVerifyNote: true,
  },
];

export const FAQS_PAGE_COPY: FaqsPageCopy = {
  header: {
    kicker: "Athlete, Parent & Coach Guide",
    title: "Frequently Asked",
    accentWord: "Questions",
    description:
      "Everything athletes and parents need to know about Taolu vs. Sanda, Sub-Junior/Junior/Senior age brackets, mandatory trial documents, qualification pathways, and joining a dojo in Sundargarh.",
    currentPage: "FAQs",
  },
  loadingLabel: "Loading frequently asked questions...",
  errorLabel: "Unable to load FAQs.",
  topicSingular: "topic",
  topicPlural: "topics",
  topicsSummarySuffix: "covering rules, eligibility, and admission",
  expandAllLabel: "Expand All",
  collapseAllLabel: "Collapse All",
  ctaHeading: "Still Have a Question?",
  ctaDescription:
    "Reach out to our block coordinators, PUMAS International, Surabhi Sports Society, or the Wushu Association of Odisha (WAO) Bhubaneswar Secretariat for confirmation.",
  ctaPrimaryLabel: "Contact Us",
  ctaSecondaryLabel: "Explore Dojos",
};
