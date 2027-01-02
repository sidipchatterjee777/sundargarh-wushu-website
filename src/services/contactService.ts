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
  return Promise.resolve({
    backdropImage: ASSETS.districtTeam,
    contactDetails: CONTACT_DETAILS,
    dojoLocalities: DOJO_LOCALITIES,
    enquiryTopics: ENQUIRY_TOPICS,
    locationMap: LOCATION_MAP,
  });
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
