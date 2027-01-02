import { apiRequest } from "../lib/api";

export interface PublicCmsResponse {
  status: "ok";
  one: Record<string, Record<string, unknown>>;
  many: Record<string, Array<Record<string, unknown>>>;
}

export interface AdminCmsItem {
  itemId: string;
  order: number;
  isHidden: boolean;
  data: Record<string, unknown>;
  updatedAt?: string;
}

export interface AdminCmsOneResponse {
  status: "ok";
  resource: string;
  kind: "one";
  data: Record<string, unknown> | null;
  updatedAt?: string | null;
}

export interface AdminCmsManyResponse {
  status: "ok";
  resource: string;
  kind: "many";
  items: AdminCmsItem[];
}

export interface UploadStatusResponse {
  status: "ok";
  provider: string;
  configured: boolean;
  allowedTypes: string[];
  maxBytes: number;
  message: string;
}

export function fetchPublicCms(): Promise<PublicCmsResponse> {
  return apiRequest<PublicCmsResponse>("/api/cms/public", { method: "GET" });
}

export function fetchAdminCmsOne(resource: string): Promise<AdminCmsOneResponse> {
  return apiRequest<AdminCmsOneResponse>(`/api/cms/${encodeURIComponent(resource)}`, {
    method: "GET",
  });
}

export function fetchAdminCmsMany(resource: string): Promise<AdminCmsManyResponse> {
  return apiRequest<AdminCmsManyResponse>(`/api/cms/${encodeURIComponent(resource)}`, {
    method: "GET",
  });
}

export function saveAdminCmsOne(
  resource: string,
  data: Record<string, unknown>,
): Promise<AdminCmsOneResponse> {
  return apiRequest<AdminCmsOneResponse>(`/api/cms/${encodeURIComponent(resource)}`, {
    method: "PUT",
    body: JSON.stringify({ data }),
  });
}

export function createAdminCmsItem(
  resource: string,
  payload: {
    itemId?: string;
    data: Record<string, unknown>;
    isHidden?: boolean;
    order?: number;
  },
): Promise<{ status: "ok"; resource: string; item: AdminCmsItem }> {
  return apiRequest<{ status: "ok"; resource: string; item: AdminCmsItem }>(
    `/api/cms/${encodeURIComponent(resource)}`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function updateAdminCmsItem(
  resource: string,
  itemId: string,
  payload: { data?: Record<string, unknown>; isHidden?: boolean; order?: number },
): Promise<{ status: "ok"; resource: string; item: AdminCmsItem }> {
  return apiRequest<{ status: "ok"; resource: string; item: AdminCmsItem }>(
    `/api/cms/${encodeURIComponent(resource)}/${encodeURIComponent(itemId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteAdminCmsItem(
  resource: string,
  itemId: string,
): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>(
    `/api/cms/${encodeURIComponent(resource)}/${encodeURIComponent(itemId)}`,
    {
      method: "DELETE",
    },
  );
}

export function fetchUploadStatus(): Promise<UploadStatusResponse> {
  return apiRequest<UploadStatusResponse>("/api/uploads/status", { method: "GET" });
}
