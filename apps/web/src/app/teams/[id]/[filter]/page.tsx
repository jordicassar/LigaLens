"use client";
import { useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import PageWrapper from "@/components/layout/PageWrapper";
import HistoryCard from "@/components/match/HistoryCard";
import MatchCard from "@/components/match/MatchCard";
import NotFound from "@/app/not-found";
import { useApi } from "@/lib/useApi";
import { filterMatches, isMatchFilter, type MatchFilter } from "@/lib/teamMatches";
import type { TeamProfile, Prediction } from "@/lib/types";

const titles: Record<MatchFilter, string> = {
  wins: "Wins",
  draws: "Draws",
  losses: "Losses",
  upcoming: "Upcoming Matches",
};

const emptyMessages: Record<MatchFilter, string> = {
  wins: "has no wins so far this season.",
  draws: "has no draws so far this season.",
  losses: "hasn't lost a match so far this season.",
  upcoming: "has no upcoming matches.",
};

export default function TeamMatches({ params }: { params: Promise<{ id: string; filter: string }> }) {
  const { id, filter } = use(params);
  const valid = isMatchFilter(filter);
  const { data: team, notFound } = useApi<TeamProfile>(`/api/teams/${id}`);
  const [isLoading, setIsLoading] = useState<number | null>(null);
  const [storePrediction, setStorePrediction] = useState<Record<number, Prediction>>({});

  if (!valid || notFound) return <NotFound />;
  if (!team) return (
    <PageWrapper>
      <div className="flex justify-center py-24">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </PageWrapper>
  );

  const matches = filterMatches(team.team.id, team.matches, filter);

  async function fetchPrediction(matchId: number) {
    setIsLoading(matchId);
    const res = await fetch("/api/predictions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId }),
    });
    if (res.ok) {
      const data = await res.json();
      setStorePrediction((prev) => ({ ...prev, [matchId]: data }));
    }
    setIsLoading(null);
  }

  return (
    <PageWrapper>
      <Link href={`/teams/${id}`} className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to {team.team.name}
      </Link>

      <div className="mb-8 flex items-center gap-4">
        {team.team.crest && (
          <Image src={team.team.crest} alt={team.team.name} width={48} height={48} className="h-12 w-12 object-contain" />
        )}
        <div>
          <h1 className="text-2xl font-extrabold text-foreground md:text-3xl">{titles[filter]}</h1>
          <p className="text-sm text-muted-foreground">
            {team.team.name} · {matches.length} {matches.length === 1 ? "match" : "matches"}
          </p>
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-lg font-semibold text-foreground">
            {team.team.name} {emptyMessages[filter]}
          </p>
          <Link
            href={`/teams/${id}`}
            className="mt-6 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Back to {team.team.name}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) =>
            filter === "upcoming" ? (
              <MatchCard
                key={match.id}
                match={match}
                prediction={storePrediction[match.id]}
                isLoading={isLoading === match.id}
                onPredict={() => fetchPrediction(match.id)}
              />
            ) : (
              <HistoryCard key={match.id} match={match} teamId={team.team.id} />
            )
          )}
        </div>
      )}
    </PageWrapper>
  );
}