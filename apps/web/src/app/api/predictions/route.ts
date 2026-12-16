import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { predictScore } from "@/lib/predictions";

export async function POST(req: NextRequest) {
  try {
    const { matchId } = await req.json();

    if (!Number.isInteger(matchId)) {
      return NextResponse.json({ message: "matchId must be an integer"  },
        { status: 400 });
    }

    const match = await prisma.match.findUnique({ where: { id: matchId } });
    if (!match) return NextResponse.json({ message: "Match not found" }, { status: 404 });

    const prior = {
      homeScore: { not: null },
      awayScore: { not: null },
      date: { lt: match.date },
    };

    const [homeHomeGames, awayAwayGames, homeAllGames, awayAllGames] = await Promise.all([
      prisma.match.findMany({ where: { ...prior, homeTeamId: match.homeTeamId }, orderBy: { date: "desc" } }),
      prisma.match.findMany({ where: { ...prior, awayTeamId: match.awayTeamId }, orderBy: { date: "desc" } }),
      prisma.match.findMany({
        where: { ...prior, OR: [{ homeTeamId: match.homeTeamId }, { awayTeamId: match.homeTeamId }] },
        orderBy: { date: "desc" },
      }),
      prisma.match.findMany({
        where: { ...prior, OR: [{ homeTeamId: match.awayTeamId }, { awayTeamId: match.awayTeamId }] },
        orderBy: { date: "desc" },
      }),
    ]);

    const { predictedHome, predictedAway } = predictScore({
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
      homeHomeGames,
      awayAwayGames,
      homeAllGames,
      awayAllGames,
    });

    return NextResponse.json({ predictedHome, predictedAway });

  } catch {
    return NextResponse.json({ message: "Failed to create prediction" }, { status: 500 });
  }
}
