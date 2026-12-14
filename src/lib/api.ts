export interface AuthRole {
  id: string;
  name: string;
  slug: string;
  isSystemRole: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: AuthRole;
  permissions: string[];
}

export interface AuthResponse {
  status: "ok";
  user: AuthUser;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: "include",
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      "Unable to reach the SDWA backend server. Confirm the Express server is running on port 4000.",
    );
  }

  let payload: { status?: string; message?: string } | null = null;
  try {
    payload = (await response.json()) as { status?: string; message?: string };
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message || `Request failed (${response.status})`,
    );
  }

  return payload as T;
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

export function submitContactMessageRequest(
  input: SubmitContactMessageInput,
): Promise<{ status: "ok"; message: SavedContactMessage }> {
  return apiRequest<{ status: "ok"; message: SavedContactMessage }>("/api/messages", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/* -------------------------------------------------------------------------- */
/* Platform Admin: Users & Roles                                              */
/* -------------------------------------------------------------------------- */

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

export function deleteAdminUserRequest(
  userId: string,
): Promise<{ status: "ok"; message: string }> {
  return apiRequest<{ status: "ok"; message: string }>(`/api/admin/users/${userId}`, {
    method: "DELETE",
  });
}
