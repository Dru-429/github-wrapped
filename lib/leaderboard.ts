export type LeaderboardPeriod = "24h" | "7d"
export type LeaderboardSort = "commits" | "gitMoney"

export type LeaderboardEntry = {
  rank: number
  username: string
  name: string | null
  avatarUrl: string
  favouriteLanguage: string | null
  totalCommits: number
  gitMoney: number
}

export type LeaderboardPage = {
  entries: LeaderboardEntry[]
  hasMore: boolean
}
