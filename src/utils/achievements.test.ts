import { describe, expect, it } from "vitest";
import type { AchievementRecord } from "../types/sdwa";
import { getAchievementStats, getMedalTallyByTier } from "./achievements";

const sampleRecord = (overrides: Partial<AchievementRecord>): AchievementRecord => ({
  id: "rec-1",
  athlete: "Test Athlete",
  medal: "Gold",
  event: "Sample Event",
  discipline: "Taolu",
  year: "2025",
  category: "State & District",
  tier: "State",
  centre: "Rourkela",
  club: "Sample Club",
  coach: "Sample Coach",
  details: "Sample details",
  image: "",
  ...overrides,
});

describe("getAchievementStats", () => {
  it("handles an empty achievements list safely", () => {
    expect(getAchievementStats([])).toEqual({
      totalCount: 0,
      nationalGamesCount: 0,
      nationalGamesSummary: "0 Medals",
      nationalGamesSublabel: "No active records",
      nationalsCount: 0,
      nationalsSummary: "0 Honours",
      stateCount: 0,
      stateYearRange: "—",
      stateMedalsSummary: "0 Honours",
    });
  });

  it("summarizes a single National Games medal and extracts state year spans including dash ranges", () => {
    const records: AchievementRecord[] = [
      sampleRecord({
        id: "ng-1",
        category: "National Games",
        tier: "National",
        medal: "Bronze",
        year: "2025",
      }),
      sampleRecord({
        id: "nat-1",
        category: "Nationals",
        tier: "National",
        medal: "Silver",
        year: "2018",
      }),
      sampleRecord({
        id: "nat-2",
        category: "Nationals",
        tier: "National",
        medal: "Pioneer",
        year: "Foundational Era",
      }),
      sampleRecord({
        id: "st-1",
        category: "State & District",
        tier: "State",
        medal: "Gold",
        year: "2024",
      }),
      sampleRecord({
        id: "st-2",
        category: "State & District",
        tier: "State",
        medal: "Bronze",
        year: "2026–27",
      }),
    ];

    expect(getAchievementStats(records)).toEqual({
      totalCount: 5,
      nationalGamesCount: 1,
      nationalGamesSummary: "1 Bronze",
      nationalGamesSublabel: "2025 Dehradun",
      nationalsCount: 2,
      nationalsSummary: "2 Honours",
      stateCount: 2,
      stateYearRange: "2024–27",
      stateMedalsSummary: "2 Gold & Bronze",
    });
  });

  it("formats single-year state records without a range suffix", () => {
    const stats = getAchievementStats([
      sampleRecord({
        category: "State & District",
        medal: "Gold",
        year: "2024",
      }),
    ]);

    expect(stats.stateYearRange).toBe("2024");
    expect(stats.stateMedalsSummary).toBe("1 Gold");
  });
});

describe("getMedalTallyByTier", () => {
  it("counts medals per tier and omits tiers with zero records", () => {
    const records: AchievementRecord[] = [
      sampleRecord({ id: "1", tier: "National", medal: "Gold" }),
      sampleRecord({ id: "2", tier: "National", medal: "Bronze" }),
      sampleRecord({ id: "3", tier: "National", medal: "Pioneer" }),
      sampleRecord({ id: "4", tier: "State", medal: "Silver" }),
    ];

    expect(getMedalTallyByTier(records)).toEqual([
      {
        tier: "National",
        gold: 1,
        silver: 0,
        bronze: 1,
        pioneer: 1,
        total: 3,
      },
      {
        tier: "State",
        gold: 0,
        silver: 1,
        bronze: 0,
        pioneer: 0,
        total: 1,
      },
    ]);
  });

  it("returns an empty array when no records are supplied", () => {
    expect(getMedalTallyByTier([])).toEqual([]);
  });
});
