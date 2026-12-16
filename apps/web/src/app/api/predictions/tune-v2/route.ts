import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MODEL_PARAMS, predictionAccuracy } from "@/lib/predictions";
import { BACKTEST_SEASON } from "@/lib/season";
import { requireSyncSecret } from "@/lib/auth";

const HOME_ADVANTAGES = [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5];

export async function GET(request: Request) {
  const denied = requireSyncSecret(request);
  if (denied) return denied;

  try {
    const played = await prisma.match.findMany({
      where: { homeScore: { not: null }, awayScore: { not: null } },
      orderBy: { date: "desc" },
    });
    const backtest = played.filter((m) => m.season === BACKTEST_SEASON);

    const results = HOME_ADVANTAGES.map((homeAdvantage) => {
      const result = predictionAccuracy(backtest, played, { ...MODEL_PARAMS, homeAdvantage });
      return {
        homeAdvantage,
        correct: result.correctPredictions,
        total: result.totalPredictions,
        accuracy: Math.round(result.accuracy * 10) / 10,
      };
    }).sort((a, b) => b.accuracy - a.accuracy);

    return NextResponse.json(results);
  } catch (error) {
    console.error("GET /api/predictions/tune-v2 failed:", error);
    return NextResponse.json({ message: "Failed to run experiment" }, { status: 500 });
  }
}