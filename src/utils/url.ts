const ALLOWED_URL_PROTOCOLS = new Set(["https:", "tel:", "mailto:"]);

export function isSafeUrl(url: string | null | undefined): url is string {
  if (typeof url !== "string") {
    return false;
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return ALLOWED_URL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}
