import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    match: { findUnique: vi.fn(), findMany: vi.fn() },
  },
}));

const post = (body: unknown) =>
  POST(
    new NextRequest("http://localhost/api/predictions", {
      method: "POST",
      body: JSON.stringify(body),
    })
  );

describe("POST /api/predictions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 404 when the match does not exist", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValue(null);
    const res = await post({ matchId: 999 });
    expect(res.status).toBe(404);
    expect(prisma.match.findMany).not.toHaveBeenCalled();
  });

  it("returns 400 when matchId is missing", async () => {
    const res = await post({});
    expect(res.status).toBe(400);
    expect(prisma.match.findUnique).not.toHaveBeenCalled();
  });

  it("returns 400 when matchId is not an integer", async () => {
    const res = await post({ matchId: "abc" });
    expect(res.status).toBe(400);
    expect(prisma.match.findUnique).not.toHaveBeenCalled();
  });

  it("returns the predicted score for a valid match", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValue({
      id: 1,
      homeTeamId: 1,
      awayTeamId: 2,
      date: new Date("2026-12-20"),
    } as never);
    vi.mocked(prisma.match.findMany).mockResolvedValue([]);

    const res = await post({ matchId: 1 });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ predictedHome: 1, predictedAway: 0 })
  });
});