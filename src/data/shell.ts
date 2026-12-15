import type { FooterInfo, NewsTickerConfig, TopbarInfo } from "../types/sdwa";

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

export const NEWS_TICKER_CONFIG: NewsTickerConfig = {
  enabled: true,
  badge: "SDWA Bulletins",
  extraAnnouncements: [
    "WAO Bye-Law Amendment Notice ahead of 2027 District Elections [VERIFY]",
    "WAI Athlete Portal ID & MBBS Medical Fitness mandatory for District Trials",
  ],
};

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
    "Official Sundargarh office-bearer phone & email: Contact details coming soon [VERIFY].",
  waoOfficeLabel: "WAO State Office:",
  waoOfficeDetails:
    "B-24, Kanak Nagar, Unit-III, Bhubaneswar 751001 · Contact details coming soon [VERIFY]",
  affiliationsLine: "Affiliated to WAO · WAI · Odisha Olympic Association",
  locationLine: "Rourkela · Sundargarh · Odisha · India",
  disclaimerText:
    "Sundargarh District Wushu Association (SDWA). Prototype portal — items marked [VERIFY] require official SDWA / WAO confirmation prior to gazetted publication.",
};
