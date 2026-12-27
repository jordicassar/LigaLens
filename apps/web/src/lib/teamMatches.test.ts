import { describe, it, expect } from "vitest";
import { filterMatches, isMatchFilter } from "./teamMatches";

const TEAM = 1;
const game = (date: string, homeTeamId: number, awayTeamId: number, homeScore: number | null, awayScore: number | null) => ({
  date,
  homeTeamId,
  awayTeamId,
  homeScore,
  awayScore,
});

const matches = [
  game("2026-09-01", TEAM, 2, 2, 0),
  game("2026-09-08", 3, TEAM, 1, 1),
  game("2026-09-15", 4, TEAM, 3, 1),
  game("2026-09-22", TEAM, 5, 1, 0),
  game("2027-01-10", TEAM, 6, null, null),
  game("2027-01-03", 7, TEAM, null, null),
  game("2026-09-29", 8, 9, 2, 0),
];

describe("filterMatches", () => {
  it("returns wins home and away, newest first", () => {
    expect(filterMatches(TEAM, matches, "wins").map((m) => m.date)).toEqual(["2026-09-22", "2026-09-01"]);
  });

  it("returns draws and losses", () => {
    expect(filterMatches(TEAM, matches, "draws").map((m) => m.date)).toEqual(["2026-09-08"]);
    expect(filterMatches(TEAM, matches, "losses").map((m) => m.date)).toEqual(["2026-09-15"]);
  });

  it("returns upcoming matches soonest first", () => {
    expect(filterMatches(TEAM, matches, "upcoming").map((m) => m.date)).toEqual(["2027-01-03", "2027-01-10"]);
  });

  it("ignores other teams' matches and returns an empty list when there are none", () => {
    expect(filterMatches(10, matches, "wins")).toEqual([]);
  });
});

describe("isMatchFilter", () => {
  it("accepts the four filters and rejects anything else", () => {
    expect(["wins", "draws", "losses", "upcoming"].every(isMatchFilter)).toBe(true);
    expect(isMatchFilter("goals")).toBe(false);
  });
});
