import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    match: { findUnique: vi.fn(), findMany: vi.fn() },
  },
}));

const get = (id: string) =>
  GET(new NextRequest(`http://localhost/api/matches/${id}`), {
    params: Promise.resolve({ id }),
  });

describe("GET /api/matches/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 404 for a non-numeric id without querying the database", async () => {
    const res = await get("abc");
    expect(res.status).toBe(404);
    expect(prisma.match.findUnique).not.toHaveBeenCalled();
  });

  it("returns 404 when the match does not exist", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValue(null);
    const res = await get("999");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ message: "Match not found" });
  });

  it("returns 500 when the database fails", async () => {
    vi.mocked(prisma.match.findUnique).mockRejectedValue(new Error("db down"));
    const res = await get("1");
    expect(res.status).toBe(500);
  });
});