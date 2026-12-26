import { after } from "next/server"
import { WRAPPED_YEAR } from "./constants"
import type { GitHubSnapshot } from "./github"
import { Prisma } from "./generated/prisma/client"
import { getPrisma } from "./prisma"

export async function persistGitHubGeneration(githubId: string, generatedAt: Date, snapshot: GitHubSnapshot | null) {
  const prisma = getPrisma()
  const key = { githubId, year: WRAPPED_YEAR }
  const where = { githubId_year: key }

  for (let attempt = 0; ; attempt++) {
    try {
      await prisma.$transaction(async (db) => {
        const leaderboard = await db.leaderboard.findUnique({
          where,
          select: { lastGeneratedAt: true, updatedAt: true, gitMoney: true },
        })
        const lastGeneratedAt = leaderboard && leaderboard.lastGeneratedAt > generatedAt
          ? leaderboard.lastGeneratedAt
          : generatedAt
        const leaderboardMoney = snapshot?.gitMoney ?? leaderboard?.gitMoney

        if (snapshot && leaderboardMoney != null && (!leaderboard || snapshot.fetchedAt > leaderboard.updatedAt)) {
          const latest = {
            username: snapshot.username,
            name: snapshot.name,
            avatarUrl: snapshot.avatarUrl,
            favouriteLanguage: snapshot.favouriteLanguage,
            totalCommits: snapshot.totalCommits,
            gitMoney: leaderboardMoney,
            lastGeneratedAt,
            updatedAt: snapshot.fetchedAt,
          }
          await db.leaderboard.upsert({ where, create: { ...key, ...latest }, update: latest })
        } else if (leaderboard && lastGeneratedAt > leaderboard.lastGeneratedAt) {
          // A visit can refresh recency without changing the statistics' timestamp.
          await db.leaderboard.update({ where, data: { lastGeneratedAt, updatedAt: leaderboard.updatedAt } })
        }

        if (!snapshot) return
        const profile = await db.codingProfile.findUnique({ where, select: { updatedAt: true, gitMoney: true } })
        const profileMoney = snapshot.gitMoney ?? profile?.gitMoney
        if (profileMoney == null || (profile && snapshot.fetchedAt <= profile.updatedAt)) return

        const latest = {
          username: snapshot.username,
          languageDistribution: snapshot.languageDistribution,
          favouriteWeekday: snapshot.favouriteWeekday,
          favouriteMonth: snapshot.favouriteMonth,
          totalCommits: snapshot.totalCommits,
          totalPRs: snapshot.totalPRs,
          totalIssues: snapshot.totalIssues,
          gitMoney: profileMoney,
          weekdayDistribution: snapshot.weekdayDistribution,
          monthlyDistribution: snapshot.monthlyDistribution,
          longestStreak: snapshot.longestStreak,
          activeDays: snapshot.activeDays,
          updatedAt: snapshot.fetchedAt,
        }
        await db.codingProfile.upsert({ where, create: { ...key, ...latest }, update: latest })
      }, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        // Acquiring a fresh Neon connection can exceed Prisma's default two seconds.
        maxWait: 8_000,
        timeout: 10_000,
      })
      return
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) ||
        !["P2028", "P2034", "P2002"].includes(error.code) || attempt >= 1) throw error
    }
  }
}

export function scheduleGitHubPersistence(githubId: string | null, loadSnapshot: () => GitHubSnapshot | null | Promise<GitHubSnapshot | null>) {
  if (!githubId) return
  const generatedAt = new Date()

  after(async () => {
    let snapshot: GitHubSnapshot | null = null
    try {
      snapshot = await loadSnapshot()
    } catch (error) {
      console.warn("Could not load yearly GitHub statistics:", error)
    }

    try {
      await persistGitHubGeneration(githubId, generatedAt, snapshot)
    } catch (error) {
      console.error("Could not persist GitHub generation:", error)
    }
  })
}
