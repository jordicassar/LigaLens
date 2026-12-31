import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CURRENT_SEASON, currentSeasonTeams } from "@/lib/season";
import type { MatchSummary, TeamSummary } from "@/lib/types";

export const MATCHES_TAG = "matches";

const ONE_DAY = 60 * 60 * 24;
const teamFields = { id: true, name: true, crest: true } as const;

export const getTeams = unstable_cache(
  async (): Promise<TeamSummary[]> =>
    prisma.team.findMany({
      where: currentSeasonTeams,
      select: teamFields,
      orderBy: { name: "asc" },
    }),
  ["home-teams", String(CURRENT_SEASON)],
  { tags: [MATCHES_TAG], revalidate: ONE_DAY }
);

export const getMatches = unstable_cache(
  async (): Promise<MatchSummary[]> => {
    const matches = await prisma.match.findMany({
      where: { season: CURRENT_SEASON },
      select: {
        id: true,
        date: true,
        homeScore: true,
        awayScore: true,
        homeTeamId: true,
        awayTeamId: true,
        homeTeam: { select: teamFields },
        awayTeam: { select: teamFields },
      },
      orderBy: { date: "desc" },
    });
    return matches.map((m) => ({ ...m, date: m.date.toISOString() }));
  },
  ["home-matches", String(CURRENT_SEASON)],
  { tags: [MATCHES_TAG], revalidate: ONE_DAY }
);
