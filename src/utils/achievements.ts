import type {
  AchievementRecord,
  AchievementStats,
  AchievementTier,
  TierMedalTally,
} from "../types/sdwa";

const extractYearsFromLabel = (label: string): number[] => {
  const years: number[] = [];
  const fullMatch = label.match(/\b(19|20)\d{2}\b/g);
  if (fullMatch) {
    for (const m of fullMatch) {
      years.push(Number(m));
    }
  }
  const rangeMatch = label.match(/\b((?:19|20)\d{2})\s*[–-]\s*(\d{2})\b/);
  if (rangeMatch) {
    const centuryPrefix = rangeMatch[1].slice(0, 2);
    years.push(Number(`${centuryPrefix}${rangeMatch[2]}`));
  }
  return years;
};

export const getAchievementStats = (records: AchievementRecord[]): AchievementStats => {
  const nationalGames = records.filter((item) => item.category === "National Games");
  const nationals = records.filter((item) => item.category === "Nationals");
  const stateRecords = records.filter((item) => item.category === "State & District");

  const nationalGamesCount = nationalGames.length;
  const nationalGamesSummary =
    nationalGamesCount === 0
      ? "0 Medals"
      : nationalGamesCount === 1
        ? `1 ${nationalGames[0].medal}`
        : `${nationalGamesCount} Medals`;

  const nationalGamesYears = nationalGames.flatMap((r) => extractYearsFromLabel(r.year));
  const nationalGamesSublabel =
    nationalGamesYears.length > 0
      ? `${Math.max(...nationalGamesYears)} Dehradun`
      : nationalGamesCount > 0
        ? nationalGames[0].year
        : "No active records";

  const nationalsCount = nationals.length;
  const nationalsSummary = `${nationalsCount} ${nationalsCount === 1 ? "Honour" : "Honours"}`;

  const stateYears = stateRecords.flatMap((r) => extractYearsFromLabel(r.year));
  let stateYearRange = "—";
  if (stateYears.length > 0) {
    const minYear = Math.min(...stateYears);
    const maxYear = Math.max(...stateYears);
    stateYearRange = minYear === maxYear ? `${minYear}` : `${minYear}–${String(maxYear).slice(-2)}`;
  }

  const stateCount = stateRecords.length;
  const uniqueStateMedals = Array.from(new Set(stateRecords.map((r) => r.medal)));
  const stateMedalsSummary =
    stateCount === 0
      ? "0 Honours"
      : uniqueStateMedals.length <= 2
        ? `${stateCount} ${uniqueStateMedals.join(" & ")}`
        : `${stateCount} Honours`;

  return {
    totalCount: records.length,
    nationalGamesCount,
    nationalGamesSummary,
    nationalGamesSublabel,
    nationalsCount,
    nationalsSummary,
    stateCount,
    stateYearRange,
    stateMedalsSummary,
  };
};

export const getMedalTallyByTier = (records: AchievementRecord[]): TierMedalTally[] => {
  const tiers: AchievementTier[] = ["International", "National", "State"];
  return tiers
    .map((tier) => {
      const tierRecords = records.filter((r) => r.tier === tier);
      const gold = tierRecords.filter((r) => r.medal === "Gold").length;
      const silver = tierRecords.filter((r) => r.medal === "Silver").length;
      const bronze = tierRecords.filter((r) => r.medal === "Bronze").length;
      const pioneer = tierRecords.filter((r) => r.medal === "Pioneer").length;
      return {
        tier,
        gold,
        silver,
        bronze,
        pioneer,
        total: tierRecords.length,
      };
    })
    .filter((tally) => tally.total > 0);
};
