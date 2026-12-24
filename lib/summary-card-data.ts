import { LANGUAGE_COLORS, MONTH_NAMES, WRAPPED_YEAR } from "./constants"
import { LANGUAGE_METADATA } from "./language-metadata"
import { getLanguageShares } from "./language-usage"
import type { ContributionDay, GitHubStats } from "./types"

const summaryLanguageColors = new Map([
  ["Python", "#b39af5"],
  ["Go", "#47cbc7"],
])
const fallbackLanguageColors = ["#f6b44c", "#68d483", "#ef799d", "#83b8ff", "#ec795b", "#d2da76", "#c685e8", "#89bdab"]

function colorDistance(first: string, second: string) {
  const a = Number.parseInt(first.slice(1), 16)
  const b = Number.parseInt(second.slice(1), 16)
  return Math.hypot((a >> 16) - (b >> 16), ((a >> 8) & 255) - ((b >> 8) & 255), (a & 255) - (b & 255))
}

export function getLanguageDistribution(usage: GitHubStats["languageUsage"]) {
  const used = new Set<string>()
  const legendColors: string[] = []

  return getLanguageShares(usage).sort((a, b) => b.percentage - a.percentage).map(({ name, percentage }, index) => {
    const key = name === "PL/pgSQL" ? "PLpgSQL" : name
    const preferred = summaryLanguageColors.get(name) ?? (
      Object.hasOwn(LANGUAGE_METADATA, key) ? LANGUAGE_METADATA[key].bgcolor
        : Object.hasOwn(LANGUAGE_COLORS, name) ? LANGUAGE_COLORS[name] : "#9a91b6"
    )
    const candidates = [preferred.toLowerCase(), ...fallbackLanguageColors]
    const color = candidates.find((candidate) =>
      !used.has(candidate) && (index >= 6 || legendColors.every((other) => colorDistance(candidate, other) >= 85)),
    ) ?? `hsl(${(index * 137.508) % 360}, 65%, 62%)`

    used.add(color)
    if (index < 6 && color.startsWith("#")) legendColors.push(color)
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
