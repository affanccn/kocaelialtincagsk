import { getAllStandings } from "@/lib/kaskf-standings";
import { StandingsTabs } from "./StandingsTabs";

export async function StandingsSection({ showHeading = true }: { showHeading?: boolean }) {
  const leagues = await getAllStandings();
  return <StandingsTabs leagues={leagues} showHeading={showHeading} />;
}
