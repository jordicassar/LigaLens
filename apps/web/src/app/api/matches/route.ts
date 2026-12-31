import { NextResponse } from "next/server";
import { getMatches } from "@/lib/homeData";

export async function GET() {
  try {
    return NextResponse.json(await getMatches());
  } catch (error) {
    console.error("GET /api/matches failed:", error);
    return NextResponse.json({ message: "Failed to fetch matches" }, { status: 500 });
  }
}