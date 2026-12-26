import { describe, it, expect } from "vitest";
import { venueRecords, ordinal } from "./teamRecord";

const TEAM = 1;
const game = (homeTeamId: number, awayTeamId: number, homeScore: number | null, awayScore: number | null) => ({
  homeTeamId,
  awayTeamId,
  homeScore,
  awayScore,
});

describe("venueRecords", () => {
  it("splits results into home and away", () => {
    const { home, away } = venueRecords(TEAM, [
      game(TEAM, 2, 2, 0),
      game(TEAM, 3, 1, 1),
      game(4, TEAM, 0, 1),
      game(5, TEAM, 3, 0),
    ]);
    expect(home).toEqual({ won: 1, drawn: 1, lost: 0 });
    expect(away).toEqual({ won: 1, drawn: 0, lost: 1 });
  });

  it("ignores unplayed matches and other teams' matches", () => {
    const { home, away } = venueRecords(TEAM, [game(TEAM, 2, null, null), game(2, 3, 1, 0)]);
    expect(home).toEqual({ won: 0, drawn: 0, lost: 0 });
    expect(away).toEqual({ won: 0, drawn: 0, lost: 0 });
  });
});

describe("ordinal", () => {
  it.each([
    [1, "1st"], [2, "2nd"], [3, "3rd"], [4, "4th"], [10, "10th"],
    [11, "11th"], [12, "12th"], [13, "13th"], [20, "20th"], [21, "21st"], [22, "22nd"],
  ])("%i -> %s", (n, expected) => {
    expect(ordinal(n)).toBe(expected);
  });
});
