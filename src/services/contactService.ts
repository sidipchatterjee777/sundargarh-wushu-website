import { ASSETS } from "../data/assets";
import { CONTACT_DETAILS, ENQUIRY_TOPICS, LOCATION_MAP } from "../data/contact";
import { DOJO_LOCALITIES } from "../data/dojos";
import { ApiError, apiRequest } from "../lib/api";
import type {
  ContactDetailsInfo,
  ContactMessage,
  EnquiryTopicOption,
  LocalityOption,
  LocationMapInfo,
} from "../types/sdwa";
import { loadPublicCmsSnapshot, pickCmsOne, pickVisibleCmsList } from "./cmsMapper";

export { ApiError };
export type {
  ContactDetailsInfo,
  ContactMessage,
  EnquiryTopicOption,
  LocalityOption,
  LocationMapInfo,
};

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
  const cms = await loadPublicCmsSnapshot();
  return {
    backdropImage: ASSETS.districtTeam,
    contactDetails: pickCmsOne(cms, "contact", CONTACT_DETAILS),
    dojoLocalities: pickVisibleCmsList<LocalityOption>(cms, "localities").length
      ? pickVisibleCmsList<LocalityOption>(cms, "localities")
      : DOJO_LOCALITIES,
    enquiryTopics: pickVisibleCmsList<EnquiryTopicOption>(cms, "topics").length
      ? pickVisibleCmsList<EnquiryTopicOption>(cms, "topics")
      : ENQUIRY_TOPICS,
    locationMap: pickCmsOne(cms, "map", LOCATION_MAP),
  };
}

export interface AdminContactMessage extends SavedContactMessage {
  updatedAt?: string;
  restrictedFields?: string[];
}

export function submitContactMessageRequest(
  input: SubmitContactMessageInput,
): Promise<{ status: "ok"; message: SavedContactMessage }> {
  return apiRequest<{ status: "ok"; message: SavedContactMessage }>("/api/messages", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchContactMessages(): Promise<{
  status: "ok";
  messages: AdminContactMessage[];
}> {
  return apiRequest<{ status: "ok"; messages: AdminContactMessage[] }>("/api/messages", {
    method: "GET",
  });
}

export function deleteContactMessageRequest(
  id: string,
): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>(`/api/messages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
