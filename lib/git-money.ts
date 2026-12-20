export const gitMoneyCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

type GitMoneyInput = {
  stars?: number | null
  commits?: number | null
  followers?: number | null
  accountAge?: number | null
}

function isValidValue(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
}

export function calculateGitMoney({ stars, commits, followers, accountAge }: GitMoneyInput): number | null {
  if (!isValidValue(stars) || !isValidValue(commits) || !isValidValue(followers) || !isValidValue(accountAge)) {
    return null
  }

  const baseWorth = 4375
  const starWorth = 1312.5 * Math.sqrt(stars)
  const commitWorth = 700 * Math.sqrt(commits)
  const followerWorth = 1050 * Math.sqrt(followers)
  const ageWorth = 2187.5 * accountAge
  const worth = baseWorth + starWorth + commitWorth + followerWorth + ageWorth

  return Number.isFinite(worth) ? Math.round(worth) : null
}
