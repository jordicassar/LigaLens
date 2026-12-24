"use client";
import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/timeAgo";

export default function Footer() {
    const [syncedAt, setSyncedAt] = useState<string | null>(null);

    useEffect(() => {
        fetch("/api/status")
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => setSyncedAt(data?.fixturesSyncedAt ?? null))
          .catch(() => {});
    }, []);

    return (
        <footer className="mx-auto max-w-7xl px-4 pb-8 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
            {syncedAt && <span>Data updated {timeAgo(syncedAt)} · </span>}
            Fixtures from football-data.org · Teams and squads from API-Sports
        </footer>
    );
}