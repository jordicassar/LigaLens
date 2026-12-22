// Sync a few clubs a day to stay within API-Sports' 100 requests/day; each club once a week.
export const SYNC_CYCLE_DAYS = 7;

export function teamsDueToday<T>(teams: T[], date = new Date()): T[] {
    const day = date.getUTCDay();
    return teams.filter((_, i) => i % SYNC_CYCLE_DAYS === day);
}

// ?all=true syncs every club, e.g. after a transfer window.
export function teamsToSync<T>(teams: T[], request: Request, date = new Date()): T[] {
    const all = new URL(request.url).searchParams.get("all") === "true";
    return all ? teams : teamsDueToday(teams, date);
}