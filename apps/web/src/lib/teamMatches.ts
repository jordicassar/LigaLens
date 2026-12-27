export const MATCH_FILTERS = ["wins", "draws", "losses", "upcoming"] as const;
export type MatchFilter = (typeof MATCH_FILTERS)[number];

type FilterMatch = {
  date: Date | string;
  homeTeamId: number;
  awayTeamId: number;
  homeScore: number | null;
  awayScore: number | null;
};

export function isMatchFilter(value: string): value is MatchFilter {
  return (MATCH_FILTERS as readonly string[]).includes(value);
}

function outcome(teamId: number, m: FilterMatch): MatchFilter {
  if (m.homeScore === null || m.awayScore === null) return "upcoming";
  const isHome = m.homeTeamId === teamId;
  const scored = isHome ? m.homeScore : m.awayScore;
  const conceded = isHome ? m.awayScore : m.homeScore;
  return scored > conceded ? "wins" : scored < conceded ? "losses" : "draws";
}

// A team's matches for one filter: results newest first, upcoming soonest first.
export function filterMatches<T extends FilterMatch>(teamId: number, matches: T[], filter: MatchFilter): T[] {
  const time = (m: T) => new Date(m.date).getTime();
  return matches
    .filter((m) => (m.homeTeamId === teamId || m.awayTeamId === teamId) && outcome(teamId, m) === filter)
    .sort((a, b) => (filter === "upcoming" ? time(a) - time(b) : time(b) - time(a)));
}
