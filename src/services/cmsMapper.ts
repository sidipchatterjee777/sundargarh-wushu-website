import { ASSETS } from "../data/assets";
import { isSafeUrl } from "../utils/url";
import { fetchPublicCms, type PublicCmsResponse } from "./cmsService";

const ASSET_MAP: Record<string, string> = ASSETS;

let cachedSnapshotPromise: Promise<PublicCmsResponse> | null = null;

export function resetPublicCmsCache(): void {
  cachedSnapshotPromise = null;
}

/**
 * Fetches GET /api/cms/public once per page load and caches the response.
 * Intentionally rejects on network/server failure so UI displays real error states
 * with retry rather than silently concealing CMS outages.
 */
export function loadPublicCmsSnapshot(options?: { force?: boolean }): Promise<PublicCmsResponse> {
  if (options?.force || !cachedSnapshotPromise) {
    cachedSnapshotPromise = fetchPublicCms()
      .then((res) => {
        if (
          !res ||
          res.status !== "ok" ||
          typeof res.one !== "object" ||
          typeof res.many !== "object"
        ) {
          throw new Error("Received an invalid response from the content service.");
        }
        return res;
      })
      .catch((err) => {
        cachedSnapshotPromise = null;
        throw err;
      });
  }
  return cachedSnapshotPromise;
}

export function resolveCmsImage(raw: unknown, fallback = ""): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("asset:")) {
    const key = trimmed.slice("asset:".length);
    return ASSET_MAP[key] ?? fallback;
  }
  return isSafeUrl(trimmed) ? trimmed : fallback;
}

export function resolveCmsObjectImages<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => resolveCmsObjectImages(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (typeof v === "string" && v.startsWith("asset:")) {
        out[k] = resolveCmsImage(v, "");
      } else {
        out[k] = resolveCmsObjectImages(v);
      }
    }
    return out as T;
  }
  return value;
}

export function pickVisibleCmsList<T>(snapshot: PublicCmsResponse, key: string): T[] {
  const rows = snapshot.many[key];
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((item) => !item?.isHidden)
    .map((item) => resolveCmsObjectImages(item) as unknown as T);
}

export function pickCmsOne<T>(snapshot: PublicCmsResponse, key: string, fallback: T): T {
  const raw = snapshot.one[key];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fallback;
  }
  return {
    ...fallback,
    ...resolveCmsObjectImages(raw as Partial<T>),
  };
}
