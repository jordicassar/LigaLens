import { describe, it, expect } from "vitest";
import { recentForm } from "./form";

const TEAM = 1;
const game = (day: number, homeTeamId: number, awayTeamId: number, homeScore: number | null, awayScore: number | null) => ({
  date: new Date(2026, 8, day),
  homeTeamId,
  awayTeamId,
  homeScore,
  awayScore,
});

describe("recentForm", () => {
  it("keeps only the last five results", () => {
    const matches = [1, 2, 3, 4, 5, 6, 7].map((day) => game(day, TEAM, 2, 1, 0));
    expect(recentForm(TEAM, matches)).toHaveLength(5);
  });

  it("lists results oldest first, even when matches arrive out of order", () => {
    const matches = [game(3, TEAM, 2, 0, 1), game(1, TEAM, 2, 2, 0), game(2, TEAM, 2, 1, 1)];
    expect(recentForm(TEAM, matches)).toEqual(["W", "D", "L"]);
  });

  it("ignores matches that haven't been played", () => {
    expect(recentForm(TEAM, [game(1, TEAM, 2, 1, 0), game(2, TEAM, 3, null, null)])).toEqual(["W"]);
  });

  it("ignores other teams' matches", () => {
    expect(recentForm(TEAM, [game(1, 2, 3, 4, 0)])).toEqual([]);
  });

  it("reads results from the away team's side", () => {
    expect(recentForm(TEAM, [game(1, 2, TEAM, 1, 2), game(2, 3, TEAM, 3, 0)])).toEqual(["W", "L"]);
  });
});
