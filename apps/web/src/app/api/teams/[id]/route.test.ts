import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    team: { findUnique: vi.fn() },
    match: { findMany: vi.fn() },
    player: { findMany: vi.fn() },
  },
}));

const get = (id: string) =>
  GET(new NextRequest(`http://localhost/api/teams/${id}`), {
    params: Promise.resolve({ id }),
  });

describe("GET /api/teams/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 404 for a non-numeric id without querying the database", async () => {
    const res = await get("abc");
    expect(res.status).toBe(404);
    expect(prisma.team.findUnique).not.toHaveBeenCalled();
  });

  it("returns 404 when the team does not exist", async () => {
    vi.mocked(prisma.team.findUnique).mockResolvedValue(null);
    const res = await get("999");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ message: "Team not found" });
  });

  it("returns 500 when the database fails", async () => {
    vi.mocked(prisma.team.findUnique).mockRejectedValue(new Error("db down"));
    const res = await get("1");
    expect(res.status).toBe(500);
  });

  it("calculates team stats from home and away matches", async () => {
    const home = [
      { homeScore: 2, awayScore: 1 },
      { homeScore: 0, awayScore: 0 },
    ];
    const away = [{ homeScore: 3, awayScore: 1 }];

    vi.mocked(prisma.team.findUnique).mockResolvedValue({ id: 1, name: "Test FC" } as never);
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([...home, ...away] as never) // 1st call: all matches
      .mockResolvedValueOnce(home as never) // 2nd call: home matches
      .mockResolvedValueOnce(away as never); // 3rd call: away matches
    vi.mocked(prisma.player.findMany).mockResolvedValue([]);

    const res = await get("1");
    expect(res.status).toBe(200);

    const { stats } = await res.json();
    expect(stats).toEqual({
      wins: 1,
      losses: 1,
      draws: 1,
      goalsScored: 3,
      goalsConceded: 4,
      matchesPlayed: 3,
    });
  });
});
