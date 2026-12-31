import { apiRequest } from "../lib/api";
import type {
  AuditLogRecord,
  CreateOrgUnitInput,
  OrgUnitRecord,
  PermissionRegistryPayload,
  UpdateOrgUnitInput,
} from "../types/rbac";

export function fetchPermissionRegistry(): Promise<{ status: "ok" } & PermissionRegistryPayload> {
  return apiRequest<{ status: "ok" } & PermissionRegistryPayload>(
    "/api/admin/permissions/registry",
    {
      method: "GET",
    },
  );
}

export function fetchOrgUnits(): Promise<{ status: "ok"; orgUnits: OrgUnitRecord[] }> {
  return apiRequest<{ status: "ok"; orgUnits: OrgUnitRecord[] }>("/api/admin/org-units", {
    method: "GET",
  });
}

export function createOrgUnitRequest(
  input: CreateOrgUnitInput,
): Promise<{ status: "ok"; orgUnit: OrgUnitRecord }> {
  return apiRequest<{ status: "ok"; orgUnit: OrgUnitRecord }>("/api/admin/org-units", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateOrgUnitRequest(
  unitId: string,
  input: UpdateOrgUnitInput,
): Promise<{ status: "ok"; orgUnit: OrgUnitRecord }> {
  return apiRequest<{ status: "ok"; orgUnit: OrgUnitRecord }>(`/api/admin/org-units/${unitId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteOrgUnitRequest(unitId: string): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>(`/api/admin/org-units/${unitId}`, {
    method: "DELETE",
  });
}

export function fetchAuditLogs(params?: {
  action?: string;
  status?: string;
  limit?: number;
}): Promise<{ status: "ok"; logs: AuditLogRecord[] }> {
  const qs = new URLSearchParams();
  if (params?.action?.trim()) qs.set("action", params.action.trim());
  if (params?.status?.trim()) qs.set("status", params.status.trim());
  if (params?.limit) qs.set("limit", String(params.limit));
  const queryStr = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest<{ status: "ok"; logs: AuditLogRecord[] }>(`/api/admin/audit-logs${queryStr}`, {
    method: "GET",
  });
}
