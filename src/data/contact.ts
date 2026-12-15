import type { ContactDetailsInfo, EnquiryTopicOption, LocationMapInfo } from "../types/sdwa";

export const CONTACT_DETAILS: ContactDetailsInfo = {
  pageHeader: {
    kicker: "District Secretariat · WAO Verification Desk",
    title: "Contact",
    accentWord: "SDWA",
    description:
      "Connect with Sundargarh District Wushu Association training hubs, confirm trial registration documents, or reach the Wushu Association of Odisha (WAO) office in Bhubaneswar.",
    currentPage: "Contact Us",
  },
  secretariatTitle: "SDWA District Secretariat",
  secretariatLocation: "Rourkela, Sundargarh",
  secretariatAddressStatus: "Secretariat Street Address: Pending confirmation",
  primaryTrialsVenue: "Primary Trials Venue: Sector-7 Community Centre, Rourkela",
  secretariatPhoneStatus: "Official Phone / WhatsApp: Contact details coming soon",
  secretariatEmailStatus: "Official Email: Contact details coming soon",
  secretariatVerified: false,
  waoTitle: "WAO State Office",
  waoSubtitle: "Wushu Association of Odisha (Est. 1992)",
  waoAddress: "B-24, Kanak Nagar, Unit-III, Bhubaneswar 751001, Odisha",
  waoPhones: [],
  waoEmail: "",
  waoWebsiteUrl: "https://www.wushuodisha.org",
  waoWebsiteLabel: "Visit Official WAO Website",
  clubDesksHeading: "Rourkela Club Desks",
  clubDesks: [
    {
      id: "pumas-desk",
      title: "PUMAS International · Sempai Sujan Kumar Rath",
      subtitle: "Chhend · Basanty Nagar · Sector-14, Rourkela",
      contactLine: "Contact details coming soon",
    },
    {
      id: "surabhi-desk",
      title: "Surabhi Sports Society · Sarat Kumar Das",
      subtitle: "Sector-7 / Jhartarang, Rourkela (National Referee & Judge)",
      contactLine: "Contact details coming soon",
    },
  ],
  formTitle: "Block & Topic Enquiry Form",
  formSubtitle: "Route your enquiry directly by Sundargarh block and subject.",
  formMessages: {
    missingRequiredFields: "Please fill in your full name and message.",
    networkError: "We couldn't send your message right now. Please try again later.",
    genericSubmitError: "Unable to submit your enquiry right now. Please try again.",
    savedBadge: "Enquiry Saved",
    savedHeadingPrefix: "Thank you,",
    savedHeadingSuffix: ". Your enquiry has been received.",
    savedBody:
      "Your message has been logged with the SDWA Enquiry Desk. Please keep your Reference ID for follow-up.",
    resetButtonLabel: "Submit Another Enquiry",
    submitButtonLabel: "Submit Enquiry",
    submittingButtonLabel: "Sending Enquiry...",
  },
};

export const LOCATION_MAP: LocationMapInfo = {
  title: "Sundargarh District Map Pin",
  primaryVenueSummary: "Primary Trial Venue: Sector-7 Community Centre, Rourkela",
  latitude: "22.2492° N",
  longitude: "84.8536° E",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Sector+7+Community+Centre+Rourkela+Sundargarh+Odisha",
  ctaLabel: "Open in Maps",
  pins: [
    {
      id: "pin-rourkela",
      title: "Rourkela (HQ Pin)",
      description: "Sector-7 Community Centre · Original Power · PUMAS · Surabhi",
      isPrimary: true,
    },
    {
      id: "pin-rajgangpur",
      title: "Rajgangpur",
      description: "Dalmia Vidya Mandir School Hub",
    },
    {
      id: "pin-panposh",
      title: "Panposh",
      description: "Panposh Sub-Division Outreach Hub",
    },
    {
      id: "pin-talasara",
      title: "Talasara",
      description: "Talasara Rural & Tribal Scouting Hub",
    },
  ],
};

export const ENQUIRY_TOPICS: EnquiryTopicOption[] = [
  { id: "dojo", slug: "dojo", label: "Training & Dojo Admission" },
  {
    id: "trials",
    slug: "trials",
    label: "District Selection Trials & Registration",
  },
  { id: "wai-portal", label: "WAI Athlete Portal & Age Verification" },
  { id: "verification", label: "Office-Bearer & Club Verification" },
  { id: "partnerships", label: "Partnerships & Sponsorships" },
  { id: "media", slug: "media", label: "Media, News & Official Circulars" },
];
