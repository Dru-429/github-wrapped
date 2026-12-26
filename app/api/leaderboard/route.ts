import { NextResponse } from "next/server"
import { WRAPPED_YEAR } from "@/lib/constants"
import type { LeaderboardPage } from "@/lib/leaderboard"
import { getPrisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

const HOUR_MS = 3_600_000

function positiveInteger(value: string | null, fallback: number) {
  if (value === null) return fallback
  return /^[1-9]\d*$/.test(value) ? Number(value) : NaN
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const period = params.get("period") ?? "7d"
  if (period !== "24h" && period !== "7d") {
    return NextResponse.json({ error: "Period must be 24h or 7d" }, { status: 400 })
  }

  const sort = params.get("sort") ?? "commits"
  if (sort !== "commits" && sort !== "gitMoney") {
    return NextResponse.json({ error: "Sort must be commits or gitMoney" }, { status: 400 })
  }

  const limit = positiveInteger(params.get("limit"), 20)
  const page = positiveInteger(params.get("page"), 1)
  const skip = (page - 1) * limit
  if (limit > 100 || !Number.isSafeInteger(skip) || !Number.isSafeInteger(skip + limit)) {
    return NextResponse.json({ error: "Page must be a positive integer and limit must be between 1 and 100" }, { status: 400 })
  }

  const cutoff = new Date(Date.now() - (period === "24h" ? 24 : 168) * HOUR_MS)
  try {
    const entries = await getPrisma().leaderboard.findMany({
      where: { year: WRAPPED_YEAR, lastGeneratedAt: { gte: cutoff } },
      orderBy: [sort === "gitMoney" ? { gitMoney: "desc" } : { totalCommits: "desc" }, { githubId: "asc" }],
      skip,
      take: limit + 1,
      select: {
        username: true,
        name: true,
        avatarUrl: true,
        favouriteLanguage: true,
        totalCommits: true,
        gitMoney: true,
      },
    })

    return NextResponse.json<LeaderboardPage>({
      entries: entries.slice(0, limit).map((entry, index) => ({ ...entry, rank: skip + index + 1, gitMoney: entry.gitMoney.toNumber() })),
      hasMore: entries.length > limit,
    })
  } catch (error) {
    console.error("Could not load leaderboard:", error)
    return NextResponse.json({ error: "Could not load leaderboard" }, { status: 503 })
  }
}
