import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as cmsService from "./cmsService";
import { resetPublicCmsCache, resolveCmsImage } from "./cmsMapper";
import {
  getEventsContent,
  getGalleryContent,
  getHomeContent,
  getNewsContent,
} from "./contentService";

describe("Public CMS integration mapping & failure semantics", () => {
  beforeEach(() => {
    resetPublicCmsCache();
  });

  afterEach(() => {
    resetPublicCmsCache();
    vi.restoreAllMocks();
  });

  it("maps live /api/cms/public data, filters hidden entries, and resolves safe image URLs", async () => {
    const spy = vi.spyOn(cmsService, "fetchPublicCms").mockResolvedValue({
      status: "ok",
      one: {
        hero: { titleAccent: "Live CMS Spirit." },
      },
      many: {
        news: [
          {
            id: "news-live",
            title: "Updated District Headline",
            isHidden: false,
            image: "asset:wushuHero",
          },
          {
            id: "news-hidden",
            title: "Secret Draft",
            isHidden: true,
          },
        ],
        events: [
          {
            id: "event-live",
            title: "2027 Live Selection Trials",
            isHidden: false,
          },
        ],
        photos: [
          { id: "alb-shown", title: "Shown Album", isHidden: false },
          { id: "alb-hidden", title: "Hidden Album", isHidden: true },
        ],
        subevents: [
          { id: "t-1", subType: "taolu", category: "Changquan" },
          { id: "s-1", subType: "sanda", division: "Senior" },
          { id: "d-1", subType: "doc", title: "Medical Form" },
        ],
      },
    });

    const [home, news, events, gallery] = await Promise.all([
      getHomeContent(),
      getNewsContent(),
      getEventsContent(),
      getGalleryContent(),
    ]);

    expect(spy).toHaveBeenCalledTimes(1); // cached per page load
    expect(home.heroBanner.titleAccent).toBe("Live CMS Spirit.");
    expect(news.newsArticles.map((n) => n.title)).toEqual(["Updated District Headline"]);
    expect(events.events.map((e) => e.title)).toEqual(["2027 Live Selection Trials"]);
    expect(events.taoluEvents).toHaveLength(1);
    expect(events.sandaWeightClasses).toHaveLength(1);
    expect(events.trialDocuments).toHaveLength(1);
    expect(gallery.galleryAlbums.map((a) => a.title)).toEqual(["Shown Album"]);
    expect(resolveCmsImage("javascript:alert(1)", "fallback")).toBe("fallback");
    expect(resolveCmsImage("https://cdn.example.com/photo.webp", "fallback")).toBe(
      "https://cdn.example.com/photo.webp",
    );
  });

  it("rejects on CMS API failure without silently returning bundled fallback data", async () => {
    vi.spyOn(cmsService, "fetchPublicCms").mockRejectedValue(new Error("CMS API down"));
    await expect(getNewsContent()).rejects.toThrow("CMS API down");
  });
});
