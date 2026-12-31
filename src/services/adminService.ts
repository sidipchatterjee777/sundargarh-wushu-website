import { ApiError, apiRequest } from "../lib/api";
import type { OrgScope, OrgUnitSummary } from "../types/rbac";

export { ApiError };

export interface AdminRoleSummary {
  id: string;
  name: string;
  slug: string;
  isSystemRole: boolean;
  authorityRank?: number;
  orgScope?: OrgScope;
  isActive?: boolean;
}

export interface AdminRoleRecord extends AdminRoleSummary {
  description: string;
  authorityRank: number;
  orgScope: OrgScope;
  allowedOrgUnits: string[];
  permissions: string[];
  isActive: boolean;
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  orgScope?: string;
  orgUnit: OrgUnitSummary | null;
  role: AdminRoleSummary | null;
  restrictedFields?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdminUserInput {
  fullName: string;
  email: string;
  password: string;
  roleId: string;
  orgUnitId?: string;
  isActive?: boolean;
}

export interface UpdateAdminUserInput {
  fullName?: string;
  email?: string;
  password?: string;
  roleId?: string;
  orgUnitId?: string;
  isActive?: boolean;
}

export interface CreateCustomRoleInput {
  name: string;
  slug?: string;
  description?: string;
  authorityRank: number;
  orgScope: OrgScope;
  allowedOrgUnits?: string[];
  permissions: string[];
  isActive?: boolean;
}

export interface UpdateRoleInput {
  name?: string;
  description?: string;
  authorityRank?: number;
  orgScope?: OrgScope;
  allowedOrgUnits?: string[];
  permissions?: string[];
  isActive?: boolean;
}

export function fetchAdminRoles(query = ""): Promise<{ status: "ok"; roles: AdminRoleRecord[] }> {
  const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
  return apiRequest<{ status: "ok"; roles: AdminRoleRecord[] }>(`/api/admin/roles${qs}`, {
    method: "GET",
  });
}

export function createCustomRoleRequest(
  input: CreateCustomRoleInput,
): Promise<{ status: "ok"; role: AdminRoleRecord }> {
  return apiRequest<{ status: "ok"; role: AdminRoleRecord }>("/api/admin/roles", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateRoleRequest(
  roleId: string,
  input: UpdateRoleInput,
): Promise<{ status: "ok"; role: AdminRoleRecord }> {
  return apiRequest<{ status: "ok"; role: AdminRoleRecord }>(`/api/admin/roles/${roleId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteCustomRoleRequest(
  roleId: string,
): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>(`/api/admin/roles/${roleId}`, {
    method: "DELETE",
  });
}

export function reassignAndDeleteRoleRequest(
  roleId: string,
  replacementRoleId: string,
): Promise<{ status: "ok"; reassignedCount: number; message: string }> {
  return apiRequest<{ status: "ok"; reassignedCount: number; message: string }>(
    `/api/admin/roles/${roleId}/reassign-and-delete`,
    {
      method: "POST",
      body: JSON.stringify({ replacementRoleId }),
    },
  );
}

export function fetchAdminUsers(query = ""): Promise<{ status: "ok"; users: AdminUserRecord[] }> {
  const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
  return apiRequest<{ status: "ok"; users: AdminUserRecord[] }>(`/api/admin/users${qs}`, {
    method: "GET",
  });
}

export function createAdminUserRequest(
  input: CreateAdminUserInput,
): Promise<{ status: "ok"; user: AdminUserRecord }> {
  return apiRequest<{ status: "ok"; user: AdminUserRecord }>("/api/admin/users", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateAdminUserRequest(
  userId: string,
  input: UpdateAdminUserInput,
): Promise<{ status: "ok"; user: AdminUserRecord }> {
  return apiRequest<{ status: "ok"; user: AdminUserRecord }>(`/api/admin/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteAdminUserRequest(userId: string): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>(`/api/admin/users/${userId}`, {
    method: "DELETE",
  });
}
