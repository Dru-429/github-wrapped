export function getLanguageShares(usage: Readonly<Record<string, number>> | undefined) {
  const entries = Object.entries(usage ?? {}).filter(([, count]) => Number.isFinite(count) && count > 0)
  const total = entries.reduce((sum, [, count]) => sum + count, 0)
  return entries.map(([name, count]) => ({ name, percentage: (count / total) * 100 }))
}
