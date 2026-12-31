import { ApiError, apiRequest } from "../lib/api";
import type { OrgScope, OrgUnitSummary } from "../types/rbac";

export { ApiError };

export interface AuthRole {
  id: string;
  name: string;
  slug: string;
  isSystemRole: boolean;
  authorityRank?: number;
  orgScope?: OrgScope;
  isActive?: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  authorityRank?: number;
  orgScope?: OrgScope;
  orgUnit?: OrgUnitSummary | null;
  role: AuthRole;
  permissions: string[];
}

export interface AuthResponse {
  status: "ok";
  user: AuthUser;
}

export function loginRequest(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logoutRequest(): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>("/api/auth/logout", {
    method: "POST",
  });
}

export function getCurrentUserRequest(): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/api/auth/me", {
    method: "GET",
  });
}

export function changePasswordRequest(
  currentPassword: string,
  newPassword: string,
): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}
