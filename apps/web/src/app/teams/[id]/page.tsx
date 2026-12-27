"use client";
import { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trophy, XCircle, Minus, Calendar, BarChart3, TrendingUp, TrendingDown, User, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import PageWrapper from "@/components/layout/PageWrapper";
import HistoryCard from "@/components/match/HistoryCard";
import MatchCard from "@/components/match/MatchCard";
import type { TeamProfile, Prediction, StandingsEntry } from "@/lib/types";
import NotFound from "@/app/not-found";
import { useApi } from "@/lib/useApi";
import { CURRENT_SEASON, seasonLabel } from "@/lib/season";
import { recentForm } from "@/lib/form";
import FormGuide from "@/components/team/FormGuide";
import { venueRecords, ordinal, type VenueRecord } from "@/lib/teamRecord";

export default function TeamDetail({ params }: { params: Promise<{ id: string }> }) {
  const [activeTab, setActiveTab] = useState<"upcoming" | "history" | "squad">("history");
  const [isLoading, setIsLoading] = useState<number | null>(null);
  const [storePrediction, setStorePrediction] = useState<Record<number, Prediction>>({});
  const { id } = use(params);
  const { data: team, notFound } = useApi<TeamProfile>(`/api/teams/${id}`);
  const [position, setPosition] = useState<number | null>(null);

  // League position from the standings; if that request fails, the position is just left out.
  useEffect(() => {
    fetch("/api/standings")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: StandingsEntry[]) => {
        const index = rows.findIndex((row) => row.team.id === Number(id));
        setPosition(index >= 0 ? index + 1 : null);
      })
      .catch(() => {});
  }, [id]);

  if (notFound) return <NotFound />;
  if (!team) return (
      <PageWrapper>
        <div className="flex justify-center py-24">
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </PageWrapper>
    );

  const upcomingMatches = team.matches.filter((m) => m.homeScore === null);
  const playedMatches   = team.matches.filter((m) => m.homeScore !== null);
  const teamId          = parseInt(id);
  const { home, away } = venueRecords(team.team.id, team.matches);
  const winRate         = team.stats.matchesPlayed > 0
    ? Math.round((team.stats.wins / team.stats.matchesPlayed) * 100)
    : 0;

  const statTiles = [
    { label: "Wins",           value: team.stats.wins,          icon: Trophy,       color: "text-chart-1",          href: "wins" },
    { label: "Draws",          value: team.stats.draws,         icon: Minus,        color: "text-chart-3",          href: "draws" },
    { label: "Losses",         value: team.stats.losses,        icon: XCircle,      color: "text-chart-2",          href: "losses" },
    { label: "Upcoming",       value: upcomingMatches.length,   icon: Calendar,     color: "text-chart-4",          href: "upcoming" },
    { label: "Played",         value: team.stats.matchesPlayed, icon: BarChart3,    color: "text-muted-foreground" },
    { label: "Goals Scored",   value: team.stats.goalsScored,   icon: TrendingUp,   color: "text-chart-1" },
    { label: "Goals Conceded", value: team.stats.goalsConceded, icon: TrendingDown, color: "text-chart-2" },
  ].filter((tile) => tile.label !== "Upcoming" || upcomingMatches.length > 0);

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
      <section className="relative mb-10 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/5 p-8">
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-primary/8 to-transparent" />
        <div className="relative z-10 flex items-center gap-6">
          {team.team.crest && (
            <Image src={team.team.crest} alt={team.team.name} width={80} height={80} priority className="h-20 w-20 object-contain drop-shadow-lg" />
          )}
          <div>
            <h1 className="text-3xl font-extrabold text-foreground md:text-4xl">{team.team.name}</h1>
            <div className="mt-2 flex flex-col items-start gap-2">
              <Badge className="border-primary/20 bg-primary/10 text-primary hover:bg-primary/10">
                LaLiga {seasonLabel(CURRENT_SEASON)}
              </Badge>
              {position && <span className="text-sm font-semibold text-foreground">{ordinal(position)}</span>}
              <span className="whitespace-nowrap text-sm text-muted-foreground">{winRate}% win rate</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Form</span>
              <FormGuide form={recentForm(team.team.id, team.matches)} />
            </div>
            <div className="mt-2 flex flex-col items-start gap-2 text-sm text-muted-foreground">
              <span><span className="font-medium text-foreground">Home</span> {recordText(home)}</span>
              <span><span className="font-medium text-foreground">Away</span> {recordText(away)}</span>
            </div>
            <div className="mt-2 flex flex-col items-start gap-2 text-sm text-muted-foreground">
              {team.team.manager && (
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />{team.team.manager}
                </span>
              )}
              {team.team.stadium && (
                <span className="flex items-start gap-1">
                  <MapPin className="mt-[3px] h-3.5 w-3.5 shrink-0" />{team.team.stadium}{team.team.stadiumCity ? `, ${team.team.stadiumCity}` : ""}{team.team.stadiumCapacity ? ` · ${team.team.stadiumCapacity.toLocaleString()}` : ""}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className={cn("mb-12 grid grid-cols-2 gap-3 sm:grid-cols-4", statTiles.length === 7 ? "lg:grid-cols-7" : "lg:grid-cols-6")}>
        {statTiles.map(({ label, value, icon: Icon, color, href }) => {
          const content = (
            <>
              <Icon className={cn("mb-2 h-5 w-5", color)} />
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{label}</p>
            </>
          );
          const tileClass = "flex flex-col items-center rounded-xl border border-border bg-card p-4 text-center";
          return href ? (
            <Link key={label} href={`/teams/${id}/${href}`} className={cn(tileClass, "transition-all hover:border-primary/40 hover:shadow-md hover:shadow-primary/5")}>
              {content}
            </Link>
          ) : (
            <div key={label} className={tileClass}>{content}</div>
          );
        })}
      </div>

      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:gap-1 md:overflow-visible md:rounded-xl md:border md:border-border md:bg-card md:p-1">
        {[
          { key: "upcoming", label: "Upcoming Matches" },
          { key: "history", label: "Past Matches" },
          { key: "squad", label: "Squad" },
        ]
          .filter(({ key }) => key !== "upcoming" || upcomingMatches.length > 0)
          .map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as "upcoming" | "history" | "squad")}
              className={cn(
                "min-w-[40%] shrink-0 whitespace-nowrap rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors md:min-w-0 md:flex-1 md:border-0 md:py-2",
                activeTab === key
                  ? "border-primary bg-card font-semibold text-primary md:bg-primary md:font-medium md:text-primary-foreground"
                  : "border-border bg-card text-foreground md:bg-transparent md:text-muted-foreground md:hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
      </div>

      {activeTab === "upcoming" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming matches.</p>
          ) : (
            upcomingMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                prediction={storePrediction[match.id]}
                isLoading={isLoading === match.id}
                onPredict={() => fetchPrediction(match.id)}
              />
            ))
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {playedMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">No matches played yet.</p>
          ) : (
            playedMatches.map((match) => (
              <HistoryCard key={match.id} match={match} teamId={teamId} />
            ))
          )}
        </div>
      )}

      {activeTab === "squad" && (
        <div>
          {["Goalkeeper", "Defender", "Midfielder", "Attacker"].map((pos) => {
            const group = team.players.filter((p) => p.position === pos);
            if (group.length === 0) return null;
            return (
              <div key={pos} className="mb-6">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{pos}s</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                      {p.photo && <Image src={p.photo} alt={p.name ?? ""} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />}
                      <div>
                        <p className="text-sm font-medium text-foreground">{p.name}</p>
                        <p className="text-[11px] text-muted-foreground">{p.nationality}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageWrapper>
  );
}

function recordText({ won, drawn, lost }: VenueRecord) {
  return `${won}W ${drawn}D ${lost}L`;
}
