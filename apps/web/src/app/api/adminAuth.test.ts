import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { POST as sync } from "./sync/route";
import { POST as syncFixtures } from "./sync/fixtures/route";
import { GET as tune } from "./predictions/tune/route";
import { POST as syncTeams } from "./sync/teams/route";
import { POST as syncPlayers } from "./sync/players/route";
import { GET as tuneV2 } from "./predictions/tune-v2/route";
import { GET as tuneV3 } from "./predictions/tune-v3/route";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

const routes = [
  { name: "sync", handler: sync },
  { name: "sync/fixtures", handler: syncFixtures },
  { name: "predictions/tune", handler: tune },
  { name: "sync/teams", handler: syncTeams },
  { name: "sync/players", handler: syncPlayers },
  { name: "tuneV2", handler: tuneV2 },
  { name: "tuneV3", handler: tuneV3 },
];

const request = (authorization?: string) =>
  new Request("http://localhost/api/admin", {
    headers: authorization ? { authorization } : {},
  });

describe.each(routes)("$name auth", ({ handler }) => {
  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "test-secret");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 401 without a token", async () => {
    const res = await handler(request());
    expect(res.status).toBe(401);
  });

  it("returns 401 with a wrong token", async () => {
    const res = await handler(request("Bearer wrong"));
    expect(res.status).toBe(401);
  });
});