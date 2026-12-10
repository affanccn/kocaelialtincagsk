import { matches, type Match } from "@/content/site";

const byDate = (a: Match, b: Match) => +new Date(a.date) - +new Date(b.date);

export function getMatches(now = new Date()) {
  const sorted = [...matches].sort(byDate);
  const played = sorted.filter((m) => m.score || new Date(m.date) < now).reverse();
  const upcoming = sorted.filter((m) => !m.score && new Date(m.date) >= now);
  return { played, upcoming, next: upcoming[0] ?? null, last: played[0] ?? null };
}
