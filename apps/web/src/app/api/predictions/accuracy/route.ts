import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { predictionAccuracy } from "@/lib/predictions";
import { BACKTEST_SEASON, CURRENT_SEASON, seasonLabel } from "@/lib/season";

export const ACCURACY_TAG = "accuracy";

const getAccuracy = unstable_cache(
  async () => {
    const played = await prisma.match.findMany({
      where: { homeScore: { not: null }, awayScore: { not: null } },
      orderBy: { date: "desc"},
    });
    const current = played.filter((m) => m.season === CURRENT_SEASON);
    const backtest = played.filter((m) => m.season === BACKTEST_SEASON);
    return {
      season: seasonLabel(CURRENT_SEASON),
      ...predictionAccuracy(current, played),
      backtest: { season: seasonLabel(BACKTEST_SEASON), ...predictionAccuracy(backtest, played) },
    };
  },
  ["prediction-accuracy-v2"],
  { tags: [ACCURACY_TAG], revalidate: 60 * 60 * 24 } 
);

export async function GET() {
  try {
    return NextResponse.json(await getAccuracy())
  } catch {
    return NextResponse.json({ message: "Failed to fetch accuracy" }, { status: 500 });
  }
}
