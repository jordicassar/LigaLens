import { describe, it, expect } from "vitest";
import { SYNC_CYCLE_DAYS, teamsDueToday, teamsToSync } from "./syncSchedule";

const teams = Array.from({ length: 20 }, (_, i) => `team-${i}`);
const sunday = new Date("2026-12-20T05:00:00Z");
const week = Array.from({ length: SYNC_CYCLE_DAYS }, (_, d) => new Date(sunday.getTime() + d * 86_400_000));

describe("teamsDueToday", () => {
    it("syncs every club exactly once a week", () => {
        const synced = week.flatMap((day) => teamsDueToday(teams, day));
        expect(synced.sort()).toEqual([...teams].sort());
    });

    it("spreads clubs evenly, at most 3 a day, for 20 clubs", () => {
        const perDay = week.map((day) => teamsDueToday(teams, day).length);
        expect(Math.max(...perDay)).toBe(3);
        expect(Math.min(...perDay)).toBe(2);
    });
});

describe("teamsToSync", () => {
    it("syncs only today's club by default", () => {
        const request = new Request("http://localhost/api/sync/players");
        expect(teamsToSync(teams, request, sunday)).toEqual(teamsDueToday(
            teams, sunday));
    });

    it("syncs every club with ?all=true", () => {
    const request = new Request("http://localhost/api/sync/players?all=true");
    expect(teamsToSync(teams, request, sunday)).toEqual(teams);
    });
});