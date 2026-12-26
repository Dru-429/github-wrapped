import type { ContributionDay } from "./types"

const DAY_MS = 86_400_000

function favouriteIndex(distribution: number[]) {
  const max = Math.max(...distribution)
  return max > 0 ? distribution.indexOf(max) : null
}

export function summarizeContributions(days: ContributionDay[], firstDay: string, lastDay: string, accountCreatedAt: string) {
  const weekdayDistribution = Array<number>(7).fill(0)
  const monthlyDistribution = Array<number>(12).fill(0)
  const byDate = new Map<string, ContributionDay>()
  let valid = true
  for (const day of days) {
    const timestamp = Date.parse(day.date)
    if (!Number.isFinite(timestamp) || !/^\d{4}-\d{2}-\d{2}$/.test(day.date) ||
      new Date(timestamp).toISOString().slice(0, 10) !== day.date ||
      !Number.isSafeInteger(day.contributionCount) || day.contributionCount < 0) {
      valid = false
      continue
    }
    if (day.date < firstDay || day.date > lastDay) continue
    if (byDate.has(day.date)) valid = false
    byDate.set(day.date, day)
  }

  const contributionDays = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
  let previousDay = -Infinity
  let activeDays = 0
  let currentStreak = 0
  let longestStreak = 0
  for (const day of contributionDays) {
    const date = new Date(day.date)
    monthlyDistribution[date.getUTCMonth()] += day.contributionCount
    weekdayDistribution[(date.getUTCDay() + 6) % 7] += day.contributionCount
    if (date.getTime() - previousDay !== DAY_MS) currentStreak = 0
    previousDay = date.getTime()
    currentStreak = day.contributionCount > 0 ? currentStreak + 1 : 0
    if (day.contributionCount > 0) activeDays++
    longestStreak = Math.max(longestStreak, currentStreak)
  }

  const accountStart = Date.parse(accountCreatedAt.slice(0, 10))
  const expectedStart = Math.max(Date.parse(firstDay), accountStart)
  const expectedEnd = Date.parse(lastDay)
  const coveredDays = contributionDays.filter(({ date }) => Date.parse(date) >= expectedStart).length
  const complete = valid && Number.isFinite(accountStart) &&
    coveredDays === Math.max(0, (expectedEnd - expectedStart) / DAY_MS + 1)

  return {
    complete,
    contributionDays,
    weekdayDistribution,
    monthlyDistribution,
    favouriteWeekday: favouriteIndex(weekdayDistribution),
    favouriteMonth: favouriteIndex(monthlyDistribution),
    activeDays,
    currentStreak,
    longestStreak,
  }
}
