import { describe, it, expect } from "vitest";
import { timeAgo } from "./timeAgo";

const now = new Date("2026-12-24T12:00:00Z");
const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000);

describe("timeAgo", () => {
    it("says just now for anything under a minute", () => {
        expect(timeAgo(ago(30), now)).toBe("just now");
    });

    it("counts minutes", () => {
        expect(timeAgo(ago(5 * 60), now)).toBe("5 minutes ago");
    });

    it("counts hours, rounding down", () => {
        expect(timeAgo(ago(3 * 3600 + 59 * 60), now)).toBe("3 hours ago");
    });

    it("says yesterday for one day", () => {
        expect(timeAgo(ago(26 * 3600), now)).toBe("yesterday");
    });

    it("counts days", () => {
        expect(timeAgo(ago(4 * 86400), now)).toBe("4 days ago");
    });

    it("accepts an ISO string, as the API sends", () => {
        expect(timeAgo(ago(2 * 3600).toISOString(), now)).toBe("2 hours ago");
    });
});
