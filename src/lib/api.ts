export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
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
  } catch (error) {
    console.error("SDWA API request failed:", error);
    throw new ApiError(0, "We couldn't reach the service right now. Please try again later.");
  }

  let payload: { status?: string; message?: string; errors?: Record<string, string> } | null;
  try {
    payload = (await response.json()) as {
      status?: string;
      message?: string;
      errors?: Record<string, string>;
    };
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const fieldErrors =
      payload?.errors && typeof payload.errors === "object" ? payload.errors : undefined;
    const isGatewayError =
      response.status === 502 || response.status === 503 || response.status === 504;
    const fallbackMessage = isGatewayError
      ? `Backend service is currently unreachable (HTTP ${response.status}). Please verify the API server is running and try again.`
      : `Request failed (${response.status})`;
    throw new ApiError(response.status, payload?.message || fallbackMessage, fieldErrors);
  }

  return payload as T;
}
