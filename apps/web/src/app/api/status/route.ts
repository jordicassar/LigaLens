import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const fixtures = await prisma.syncStatus.findUnique({ where: { job: "fixtures" } });
    return NextResponse.json({ fixturesSyncedAt: fixtures?.finishedAt ?? null });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Failed to fetch sync status" }, { status: 500});
    }
}