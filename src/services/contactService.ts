import {
  ASSETS,
  CONTACT_DETAILS,
  DOJO_LOCALITIES,
  ENQUIRY_TOPICS,
  LOCATION_MAP,
  type ContactDetailsInfo,
  type ContactMessage,
  type EnquiryTopicOption,
  type LocalityOption,
  type LocationMapInfo,
} from "../data/sdwaData";
import { ApiError, apiRequest } from "../lib/api";

export { ApiError };
export type { ContactMessage };

export interface SubmitContactMessageInput {
  name: string;
  phone?: string;
  email?: string;
  block: string;
  topic: string;
  message: string;
}

export interface SavedContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  block: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface ContactPageContent {
  backdropImage: string;
  contactDetails: ContactDetailsInfo;
  dojoLocalities: LocalityOption[];
  enquiryTopics: EnquiryTopicOption[];
  locationMap: LocationMapInfo;
}

export async function getContactContent(): Promise<ContactPageContent> {
  return Promise.resolve({
    backdropImage: ASSETS.districtTeam,
    contactDetails: CONTACT_DETAILS,
    dojoLocalities: DOJO_LOCALITIES,
    enquiryTopics: ENQUIRY_TOPICS,
    locationMap: LOCATION_MAP,
  });
}

export function submitContactMessageRequest(
  input: SubmitContactMessageInput,
): Promise<{ status: "ok"; message: SavedContactMessage }> {
  return apiRequest<{ status: "ok"; message: SavedContactMessage }>("/api/messages", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
