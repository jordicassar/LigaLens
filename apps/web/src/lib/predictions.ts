export type Outcome = "home" | "draw" | "away";

export function outcome(homeScore: number, awayScore: number): Outcome {
  if (homeScore > awayScore) return "home";
  if (homeScore < awayScore) return "away";
  return "draw";
}

export function isPredictionCorrect(
  predictedHome: number,
  predictedAway: number,
  actualHome: number,
  actualAway: number
): boolean {
  return outcome(predictedHome, predictedAway) === outcome(actualHome, actualAway);
}
export const MODEL_PARAMS = { homeAdvantage: 0.75, strengthWeight: 1.0 };

type MatchRow = {
  homeTeamId: number,
  awayTeamId: number,
  homeScore: number | null,
  awayScore: number | null,
};

function weightedMean(values: number[]): number {
  if (values.length === 0) return 0;
  const n = values.length;
  const total = values.reduce((sum, v, i) => sum + v * (n - i), 0);
  return total / ((n * (n + 1)) / 2);
}

export function pointsPerGame(games: MatchRow[], teamId: number): number {
  if (games.length === 0) return 0;
  let points = 0;
  for (const g of games) {
    const isHome = g.homeTeamId === teamId;
    const mine = (isHome ? g.homeScore : g.awayScore) ?? 0;
    const theirs = (isHome ? g.awayScore : g.homeScore) ?? 0;
    points += mine > theirs ? 3 : mine === theirs ? 1 : 0;
  }
  return points/ games.length;
}

export function predictScore(input: {
  homeTeamId: number;
  awayTeamId: number;
  homeHomeGames: MatchRow[];
  awayAwayGames: MatchRow[];
  homeAllGames: MatchRow[];
  awayAllGames: MatchRow[];
}, params = MODEL_PARAMS): {
  predictedHome: number;
  predictedAway: number;
  homeAttack: number;
  homeDefense: number;
  awayAttack: number;
  awayDefense: number;
  homeAdvantage: number;
  homePPG: number;
  awayPPG: number;
} {
  const homeAttack = weightedMean(input.homeHomeGames.map((g) => g.homeScore ?? 0));
  const homeDefense = weightedMean(input.homeHomeGames.map((g) => g.awayScore ?? 0));
  const awayAttack = weightedMean(input.awayAwayGames.map((g) => g.awayScore ?? 0));
  const awayDefense = weightedMean(input.awayAwayGames.map((g) => g.homeScore ?? 0));

  const expHome = (homeAttack + awayDefense) / 2;
  const expAway = (awayAttack + homeDefense) / 2;

  const homePPG = pointsPerGame(input.homeAllGames, input.homeTeamId);
  const awayPPG = pointsPerGame(input.awayAllGames, input.awayTeamId);
  const strengthDiff = homePPG - awayPPG;

  return {
    predictedHome: Math.max(0, Math.round(expHome + params.homeAdvantage + params.strengthWeight * strengthDiff)),
    predictedAway: Math.max(0, Math.round(expAway - params.strengthWeight * strengthDiff)),
    homeAttack,
    homeDefense,
    awayAttack,
    awayDefense,
    homeAdvantage: params.homeAdvantage,
    homePPG,
    awayPPG,
  };
}

export const PROBABILITY_PARAMS = { homeAdvantage: 0.1, strengthWeight: 0.2 };
const MIN_EXPECTED_GOALS = 0.2;
const MAX_GOALS = 10;

function goalChances(expectedGoals: number): number[] {
  const chances = [Math.exp(-expectedGoals)];
  for (let goals = 1; goals <= MAX_GOALS; goals++) {
    chances.push((chances[goals - 1] * expectedGoals) / goals);
  }
  return chances;
}

export function outcomeProbabilities(
  p: Pick<ReturnType<typeof predictScore>, "homeAttack" | "homeDefense"
  | "awayAttack" | "awayDefense" | "homePPG" | "awayPPG">,
  params = PROBABILITY_PARAMS
) : Record<Outcome, number> {
  const strength = params.strengthWeight * (p.homePPG - p.awayPPG);
  const expHome = (p.homeAttack + p.awayDefense) / 2 + params.homeAdvantage + strength;
  const expAway = (p.awayAttack + p.homeDefense) / 2 - strength;

  const homeGoals = goalChances(Math.max(MIN_EXPECTED_GOALS, expHome));
  const awayGoals = goalChances(Math.max(MIN_EXPECTED_GOALS, expAway));


  const totals = { home: 0, draw: 0, away: 0  };
  homeGoals.forEach((homeChance, h) =>
    awayGoals.forEach((awayChance, a) => {
      totals[outcome(h, a)] += homeChance + awayChance;
    })
  );

  const sum = totals.home + totals.draw + totals.away;
  const home = Math.round((totals.home / sum) * 100);
  const away = Math.round((totals.away / sum) * 100);
  return { home, draw: 100 - home - away, away};
}

export function predictFromHistory(
  match: { homeTeamId: number, awayTeamId: number, date: Date },
  played: { homeTeamId: number, awayTeamId: number, homeScore: number | null; awayScore: number | null; date: Date}[],
  params = MODEL_PARAMS
) {
  const prior = played.filter((g) => g.date < match.date);
  return predictScore({
    homeTeamId: match.homeTeamId,
    awayTeamId: match.awayTeamId,
    homeHomeGames: prior.filter((g) => g.homeTeamId === match.homeTeamId),
    awayAwayGames: prior.filter((g) => g.awayTeamId === match.awayTeamId),
    homeAllGames: prior.filter((g) => g.homeTeamId === match.homeTeamId || g.awayTeamId === match.homeTeamId),
    awayAllGames: prior.filter((g) => g.homeTeamId === match.awayTeamId || g.awayTeamId === match.awayTeamId),
  }, params);
}

export function predictionAccuracy(
  played: { homeTeamId: number; awayTeamId: number; homeScore: number | null; awayScore: number | null; date: Date }[],
  history: typeof played = played,
  params = MODEL_PARAMS
) {
  let correctPredictions = 0;
  let exactScores = 0;
  let homeWins = 0;
  for (const m of played) {
    const { predictedHome, predictedAway, } = predictFromHistory(m, history, params);
    if (isPredictionCorrect(predictedHome, predictedAway, m.homeScore ?? 0, m.awayScore ?? 0)) correctPredictions++;
    if (predictedHome === m.homeScore && predictedAway === m.awayScore) exactScores++;
    if (outcome(m.homeScore ?? 0, m.awayScore ?? 0) === "home") homeWins++;
  }

  const percent = (n: number) => (played.length > 0 ? (n / played.length) * 100 : 0);

  return {
    totalPredictions: played.length,
    correctPredictions,
    accuracy: percent(correctPredictions),
    exactScores,
    exactScoreAccuracy: percent(exactScores),
    homeWinBaseline: percent(homeWins),
  };
}
