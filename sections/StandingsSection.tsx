"use client";

import { useEffect, useState } from "react";
import { fetchKaskfSnapshot, INITIAL_KASKF_SNAPSHOT, type LeagueStandings } from "@/lib/kaskf-client";
import { StandingsTabs } from "./StandingsTabs";

export function StandingsSection({ showHeading = true }: { showHeading?: boolean }) {
  const [leagues, setLeagues] = useState<LeagueStandings[]>(INITIAL_KASKF_SNAPSHOT.standings);

  useEffect(() => {
    let alive = true;
    fetchKaskfSnapshot().then((fresh) => {
      if (alive && fresh?.standings?.length) setLeagues(fresh.standings);
    });
    return () => {
      alive = false;
    };
  }, []);

  return <StandingsTabs leagues={leagues} showHeading={showHeading} />;
}
