export interface ClubDeskContact {
  id: string;
  title: string;
  subtitle: string;
  contactLine: string;
}

export interface ContactDetailsInfo {
  secretariatTitle: string;
  secretariatLocation: string;
  secretariatAddressStatus: string;
  primaryTrialsVenue: string;
  secretariatPhoneStatus: string;
  secretariatEmailStatus: string;
  secretariatVerified: boolean;
  waoTitle: string;
  waoSubtitle: string;
  waoAddress: string;
  waoPhones: { display: string; tel: string }[];
  waoEmail: string;
  waoWebsiteUrl: string;
  waoWebsiteLabel: string;
  clubDesksHeading: string;
  clubDesks: ClubDeskContact[];
  formTitle: string;
  formSubtitle: string;
}

export interface LocationMapPin {
  id: string;
  title: string;
  description: string;
  isPrimary?: boolean;
}

export interface LocationMapInfo {
  title: string;
  primaryVenueSummary: string;
  latitude: string;
  longitude: string;
  googleMapsUrl: string;
  ctaLabel: string;
  pins: LocationMapPin[];
}

export interface EnquiryTopicOption {
  id: string;
  slug?: string;
  label: string;
  isHidden?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  block: string;
  topic: string;
  message: string;
  createdAt: string;
}
