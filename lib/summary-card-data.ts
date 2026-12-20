import { LANGUAGE_COLORS, MONTH_NAMES, WRAPPED_YEAR } from "./constants"
import { LANGUAGE_METADATA } from "./language-metadata"
import { getLanguageShares } from "./language-usage"
import type { ContributionDay, GitHubStats } from "./types"

export function getLanguageDistribution(usage: GitHubStats["languageUsage"]) {
  return getLanguageShares(usage).sort((a, b) => b.percentage - a.percentage).map(({ name, percentage }) => {
    const key = name === "PL/pgSQL" ? "PLpgSQL" : name
    const color = Object.hasOwn(LANGUAGE_METADATA, key) ? LANGUAGE_METADATA[key].bgcolor
      : Object.hasOwn(LANGUAGE_COLORS, name) ? LANGUAGE_COLORS[name] : "#9a91b6"
    return { name, percentage, color }
  })
}

const dayMs = 86_400_000
const firstDay = Date.UTC(WRAPPED_YEAR, 0, 1)
const lastDay = Date.UTC(WRAPPED_YEAR, 11, 31)
const firstWeekday = new Date(firstDay).getUTCDay()
const weeks = Math.ceil(((lastDay - firstDay) / dayMs + firstWeekday + 1) / 7)

export function getContributionHeatmap(days: readonly ContributionDay[] = []) {
  const cells = days.flatMap(({ date, contributionCount }) => {
    const time = Date.parse(date)
    if (!Number.isFinite(time) || time < firstDay || time > lastDay || !Number.isFinite(contributionCount) || contributionCount < 0) return []
    const index = (time - firstDay) / dayMs + firstWeekday
    return [{ date, count: contributionCount, column: Math.floor(index / 7) + 1, row: (index % 7) + 1 }]
  })
  const max = Math.max(1, ...cells.map(({ count }) => count))
  const total = cells.reduce((sum, { count }) => sum + count, 0)
  return { weeks, total, cells: cells.map((cell) => ({ ...cell, intensity: Math.ceil((cell.count / max) * 4) })) }
}

export function getSummaryActivity(stats: GitHubStats, hasActivity: boolean) {
  const peak = stats.seasonalData?.peakMonth
  const hasMonthlyActivity = stats.monthlyCommits?.some((count) => count > 0) ?? hasActivity
  return {
    favouriteDay: hasActivity || hasMonthlyActivity ? stats.mostActiveDay : undefined,
    peakMonth: hasMonthlyActivity ? MONTH_NAMES.find((month) => month === peak || month.slice(0, 3) === peak) : undefined,
  }
}
