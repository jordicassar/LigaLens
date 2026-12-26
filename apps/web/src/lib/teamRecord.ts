type RecordMatch = {
  homeTeamId: number;
  awayTeamId: number;
  homeScore: number | null;
  awayScore: number | null;
};

export type VenueRecord = { won: number; drawn: number; lost: number };

export function venueRecords(teamId: number, matches: RecordMatch[]): { home: VenueRecord; away: VenueRecord } {
  const home: VenueRecord = { won: 0, drawn: 0, lost: 0 };
  const away: VenueRecord = { won: 0, drawn: 0, lost: 0 };

  for (const m of matches) {
    if (m.homeScore === null || m.awayScore === null) continue;
    const isHome = m.homeTeamId === teamId;
    if (!isHome && m.awayTeamId !== teamId) continue;

    const record = isHome ? home : away;
    const scored = isHome ? m.homeScore : m.awayScore;
    const conceded = isHome ? m.awayScore : m.homeScore;
    if (scored > conceded) record.won++;
    else if (scored < conceded) record.lost++;
    else record.drawn++;
  }

  return { home, away };
}

export function ordinal(n: number): string {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}
