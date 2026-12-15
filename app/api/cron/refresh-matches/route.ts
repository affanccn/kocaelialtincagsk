import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAllStandings } from "@/lib/kaskf-standings";
import { clearMatchesCache, getLiveMatches } from "@/lib/matches-store";

export const dynamic = "force-dynamic";

function isAuthorized(req: Request): boolean {
  if (isAdminAuthenticated()) return true;

  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = req.headers.get("authorization");
  if (cronSecret) {
    return authHeader === `Bearer ${cronSecret}`;
  }

  const ua = req.headers.get("user-agent") ?? "";
  return (
    ua.includes("Google-Cloud-Scheduler") ||
    ua.includes("vercel-cron") ||
    process.env.NODE_ENV !== "production"
  );
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    clearMatchesCache();
    revalidateTag("kaskf");

    const [matches, standings] = await Promise.all([
      getLiveMatches(new Date(), { forceFresh: true, persistAnchors: true }),
      getAllStandings(),
    ]);

    revalidatePath("/");
    revalidatePath("/maclar");

    return NextResponse.json({
      ok: true,
      refreshedAt: new Date().toISOString(),
      sourceFile: matches.sourceFile,
      hasFutureExcel: matches.hasFutureExcel,
      next: matches.next
        ? {
            category: matches.next.category,
            home: matches.next.home,
            away: matches.next.away,
            date: matches.next.date,
            weekLabel: matches.next.weekLabel,
          }
        : null,
      upcomingCount: matches.upcoming.length,
      playedCount: matches.played.length,
      standingsCount: standings.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Maç verileri yenilenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
