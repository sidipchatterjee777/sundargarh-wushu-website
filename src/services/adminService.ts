import { ApiError, apiRequest } from "../lib/api";

export { ApiError };

export interface AdminRoleSummary {
  id: string;
  name: string;
  slug: string;
  isSystemRole: boolean;
}

export interface AdminRoleRecord extends AdminRoleSummary {
  description: string;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  role: AdminRoleSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdminUserInput {
  fullName: string;
  email: string;
  password: string;
  roleId: string;
  isActive?: boolean;
}

export interface UpdateAdminUserInput {
  fullName?: string;
  email?: string;
  password?: string;
  roleId?: string;
  isActive?: boolean;
}

export interface CreateCustomRoleInput {
  name: string;
  slug?: string;
  description?: string;
  permissions: string[];
}

export function fetchAdminRoles(): Promise<{ status: "ok"; roles: AdminRoleRecord[] }> {
  return apiRequest<{ status: "ok"; roles: AdminRoleRecord[] }>("/api/admin/roles", {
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

export function deleteCustomRoleRequest(
  roleId: string,
): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>(`/api/admin/roles/${roleId}`, {
    method: "DELETE",
  });
}

export function fetchAdminUsers(): Promise<{ status: "ok"; users: AdminUserRecord[] }> {
  return apiRequest<{ status: "ok"; users: AdminUserRecord[] }>("/api/admin/users", {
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
