import { describe, it, expect } from "vitest";
import { outcome, isPredictionCorrect, pointsPerGame, predictScore, predictFromHistory, predictionAccuracy, MODEL_PARAMS, outcomeProbabilities } from "./predictions";

describe("outcome", () => {
  it("identifies a home win", () => {
    expect(outcome(2, 1)).toBe("home");
  });

  it("identifies an away win", () => {
    expect(outcome(0, 3)).toBe("away");
  });

  it("identifies a draw", () => {
    expect(outcome(1, 1)).toBe("draw");
    expect(outcome(0, 0)).toBe("draw");
  });
});

describe("isPredictionCorrect", () => {
  it("is correct when the predicted outcome matches the actual outcome", () => {
    expect(isPredictionCorrect(2, 1, 3, 0)).toBe(true);
  });

  it("is correct when both are draws regardless of scoreline", () => {
    expect(isPredictionCorrect(1, 1, 2, 2)).toBe(true);
  });

  it("is incorrect when the outcome differs", () => {
    expect(isPredictionCorrect(2, 1, 1, 1)).toBe(false);
    expect(isPredictionCorrect(1, 1, 0, 2)).toBe(false);
  });
});

describe("pointsPerGame", () => {
  it("returns 0 for no games", () => {
    expect(pointsPerGame([], 1)).toBe(0);
  });

  it("awards 3 for a win, 1 for a draw, from the team's perspective", () => {
    const games = [
      { homeTeamId: 1, awayTeamId: 2, homeScore: 2, awayScore: 0 },
      { homeTeamId: 3, awayTeamId: 1, homeScore: 1, awayScore: 1},
    ];
    expect(pointsPerGame(games, 1)).toBe(2);
  });
});

describe("predictScore", () => {
  it("favors the home side via home advantage on equal teams", () => {
    const evenGame = { homeTeamId: 1, awayTeamId: 2, homeScore: 1, awayScore: 1 };
    const { predictedHome, predictedAway } = predictScore({
      homeTeamId: 1,
      awayTeamId: 2,
      homeHomeGames: [evenGame],
      awayAwayGames: [{ homeTeamId: 3, awayTeamId: 2, homeScore: 1, awayScore: 1 }],
      homeAllGames: [evenGame],
      awayAllGames: [{ homeTeamId: 3, awayTeamId: 2, homeScore: 1, awayScore: 1 }],
    });
    expect(predictedHome).toBeGreaterThanOrEqual(predictedAway);
  });
});

const played = (homeTeamId: number, awayTeamId: number, homeScore: number, awayScore: number, date: string) => ({
  homeTeamId, awayTeamId, homeScore, awayScore, date: new Date(date),
});

describe("predictFromHistory", () => {
  const fixture = { homeTeamId: 1, awayTeamId: 2, date: new Date("2024-10-01") };

  it("ignores the fixture's own result (leak-free)", () => {
    const asHomeWin = predictFromHistory(fixture, [played(1, 2, 5, 0, "2024-10-01")]);
    const asAwayWin = predictFromHistory(fixture, [played(1, 2, 0, 5, "2024-10-01")]);
    expect(asHomeWin.predictedHome).toBe(asAwayWin.predictedHome);
    expect(asHomeWin.predictedAway).toBe(asAwayWin.predictedAway);
  });

  it("ignores matches played after the fixture", () => {
    const withoutFuture = predictFromHistory(fixture, []);
    const withFuture = predictFromHistory(fixture, [played(1, 3, 6, 0, "2024-11-01")]);
    expect(withFuture).toEqual(withoutFuture);
  });

  it("uses matches played before the fixture", () => {
    const noHistory = predictFromHistory(fixture, []);
    const withHistory = predictFromHistory(fixture, [played(1, 3, 4, 0, "2024-09-01")]);
    expect(withHistory.predictedHome).toBeGreaterThan(noHistory.predictedHome);
  });
});

describe("predictionAccuracy", () => {
  it("returns zeros when no matches have been played", () => {
    expect(predictionAccuracy([])).toEqual({
      totalPredictions: 0, correctPredictions: 0, accuracy: 0, exactScores: 0, exactScoreAccuracy: 0, homeWinBaseline: 0,
    });
  });

  it("counts correct and incorrect outcome predictions", () => {
    const result = predictionAccuracy([
      played(1, 2, 2, 0, "2024-08-15"),
      played(3, 4, 0, 1, "2024-08-15"),
    ]);
    expect(result).toEqual({
      totalPredictions: 2, correctPredictions: 1, accuracy: 50, exactScores: 0, exactScoreAccuracy: 0, homeWinBaseline: 50,
    });
  });

  it("counts exact scorelines separately from correct outcomes", () => {
    const result = predictionAccuracy([
      played(1, 2, 1, 0, "2024-08-15"),
      played(3, 4, 3, 0, "2024-08-15"),
    ]);
    expect(result).toEqual({
      totalPredictions: 2, correctPredictions: 2, accuracy: 100, exactScores: 1, exactScoreAccuracy: 50, homeWinBaseline: 100,
    });
  });

  it("always returns a percentage between 0 and 100", () => {
    const { accuracy } = predictionAccuracy([
      played(1, 2, 1, 0, "2024-08-15"),
      played(2, 1, 2, 2, "2024-08-22"),
      played(1, 2, 0, 3, "2024-08-29"),
    ]);
    expect(accuracy).toBeGreaterThanOrEqual(0);
    expect(accuracy).toBeLessThanOrEqual(100);
  });

  it("scores only given matches but learns from the full history", () => {
    const earlier = played(3, 2, 0, 4, "2024-09-01");
    const scored = played(1, 2, 0, 1, "2024-10-01");

    expect(predictionAccuracy([scored])).toEqual({
      totalPredictions: 1, correctPredictions: 0, accuracy: 0, exactScores: 0, exactScoreAccuracy: 0, homeWinBaseline: 0,
    });
    expect(predictionAccuracy([scored], [scored, earlier])).toEqual({
      totalPredictions: 1, correctPredictions: 1, accuracy: 100, exactScores: 0, exactScoreAccuracy: 0, homeWinBaseline: 0,
    });
  });
});

describe("model parameters", () => {
  const noHistory = {
    homeTeamId: 1,
    awayTeamId: 2,
    homeHomeGames: [],
    awayAwayGames: [],
    homeAllGames: [],
    awayAllGames: [],
  };

  it("uses the live parameters by default", () => {
    expect(predictScore(noHistory)).toEqual(predictScore(noHistory, MODEL_PARAMS));
  });

  it("uses the parameters it is given", () => {
    const result = predictScore(noHistory, { ...MODEL_PARAMS, homeAdvantage: 2 });
    expect(result.predictedHome).toBe(2);
  });
});

describe("outcomeProbabilities", () => {
  const even = { homeAttack: 1, homeDefense: 1, awayAttack: 1, awayDefense: 1, homePPG: 1, awayPPG: 1 };

  it("always adds up to 100", () => {
    const { home, draw, away } = outcomeProbabilities(even);
    expect(home + draw + away).toBe(100);
  });

  it("gives even teams equal chances without home advantage", () => {
    const { home, away } = outcomeProbabilities(even, { homeAdvantage: 0, strengthWeight: 0.2 });
    expect(home).toBe(away);
  });

  it("matches the exact Poisson answer for two teams expecting 1 goal each", () => {
    const evenNoHomeAdvantage = { homeAttack: 1, homeDefense: 1, awayAttack: 1, awayDefense: 1, homePPG: 1, awayPPG: 1 };
    expect(outcomeProbabilities(evenNoHomeAdvantage, { homeAdvantage: 0, strengthWeight: 0 })).toEqual({
      home: 35,
      draw: 30,
      away: 35,
    });
  });

  it("favors the stronger team, even away from home", () => {
    const { home, away } = outcomeProbabilities({ ...even, homePPG: 0.5, awayPPG: 2.5 });
    expect(away).toBeGreaterThan(home);
  });
});
