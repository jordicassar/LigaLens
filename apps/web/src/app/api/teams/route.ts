import { NextResponse } from "next/server";
import { getTeams } from "@/lib/homeData";

export async function GET() {
  try {
    return NextResponse.json(await getTeams());
  } catch (error) {
    console.error("GET /api/teams failed:", error);
    return NextResponse.json({ message: "Failed to fetch teams" }, { status: 500 });
  }
}