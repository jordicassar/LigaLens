import { FormResult } from "./types";

type FormMatch = {
    date: Date | string;
    homeTeamId: number;
    awayTeamId: number;
    homeScore: number | null;
    awayScore: number | null;
};

export function recentForm(teamId: number, matches: FormMatch[], count = 5): FormResult[] {
    return matches
      .filter((m) => m.homeScore !== null && m.awayScore !== null && (m.homeTeamId
        == teamId || m.awayTeamId === teamId))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-count)
      .map((m) => {
        const isHome = m.homeTeamId === teamId;
        const scored = isHome ? m.homeScore! : m.awayScore!;
        const conceded = isHome ? m.awayScore! : m.homeScore!;
        return scored > conceded ? "W" : scored < conceded ? "L" :   "D";
    });
}