import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: { syncStatus: { findUnique: vi.fn() } },
}));

describe("GET /api/status", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns when the fixtures sync last finished", async () => {
    vi.mocked(prisma.syncStatus.findUnique).mockResolvedValue({
      job: "fixtures",
      finishedAt: new Date("2026-12-24T05:00:00Z"),
    });
    const res = await GET();
    expect(await res.json()).toEqual({ fixturesSyncedAt: "2026-12-24T05:00:00.000Z" });
  });

  it("returns null before the first sync", async () => {
    vi.mocked(prisma.syncStatus.findUnique).mockResolvedValue(null);
    const res = await GET();
    expect(await res.json()).toEqual({ fixturesSyncedAt: null });
  });

  it("returns 500 when the database fails", async () => {
    vi.mocked(prisma.syncStatus.findUnique).mockRejectedValue(new Error("down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await GET();
    expect(res.status).toBe(500);
  });
});
