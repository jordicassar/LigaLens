// Each club's colour for the chance bar, keyed by API-Sports team id (Team.externalId).
// Several clubs share kit colours, so some use a different shade or a secondary colour
// (for example Real Madrid's gold, because white is used for draws). No two are the same.
export const TEAM_COLORS: Record<number, string> = {
  542: "#3F4FD0", // Alavés
  531: "#EE2523", // Athletic Club
  530: "#262E62", // Atlético Madrid
  529: "#A50044", // Barcelona
  538: "#8AC3EE", // Celta Vigo
  544: "#0B3FA0", // Deportivo La Coruña
  797: "#7BC043", // Elche
  540: "#00A0DF", // Espanyol
  546: "#005F73", // Getafe
  539: "#5B2A86", // Levante
  535: "#4F7CAC", // Málaga
  727: "#6E1E33", // Osasuna
  4665: "#00573F", // Racing Santander
  728: "#FF6A3D", // Rayo Vallecano
  543: "#00A650", // Real Betis
  541: "#D4A62A", // Real Madrid
  548: "#0075C9", // Real Sociedad
  536: "#B5001E", // Sevilla
  532: "#1D1D1B", // Valencia
  533: "#FFE000", // Villarreal
};

export function teamColor(team: { externalId: number | null }, fallback: string): string {
  return (team.externalId !== null && TEAM_COLORS[team.externalId]) || fallback;
}
