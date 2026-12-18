import { describe, it, expect } from "vitest";
import { TEAM_COLORS, teamColor } from "./teamColors";

describe("team colours", () => {
  it("gives every club a different colour", () => {
    const colors = Object.values(TEAM_COLORS).map((c) => c.toLowerCase());
    expect(new Set(colors).size).toBe(colors.length);
  });

  it("uses valid hex colours", () => {
    for (const color of Object.values(TEAM_COLORS)) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("returns the club's colour", () => {
    expect(teamColor({ externalId: 529 }, "fallback")).toBe(TEAM_COLORS[529]);
  });

  it("falls back for a club without a colour", () => {
    expect(teamColor({ externalId: 999999 }, "fallback")).toBe("fallback");
    expect(teamColor({ externalId: null }, "fallback")).toBe("fallback");
  });
});
