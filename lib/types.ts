export interface GitHubUser {
  name: string
  login: string
  avatarUrl: string
  bio: string
  location: string
  followers?: number
  following: number
  profileUrl: string
  createdAt?: string
}

export interface Repository {
  name: string
  commits: number
  stars: number
}

export interface Language {
  name: string
  percentage: number
}

export interface SeasonalData {
  Q1: number
  Q2: number
  Q3: number
  Q4: number
  peakMonth: string
}

export interface ContributionDay {
  date: string
  contributionCount: number
}

export interface GitHubStats {
  totalCommits: number
  longestStreak: number
  currentStreak: number
  topRepos: Repository[]
  topLanguages: Language[]
  languageUsage?: Record<string, number>
  contributionDays?: ContributionDay[]
  percentile: number
  seasonalData: SeasonalData
  monthlyCommits?: number[] // Added for chart data
  linesOfCode?: number
  prsMerged?: number
  issuesClosed?: number
  weekdayPercent?: number
  mostActiveDay?: string
}

export interface GitHubData {
  user: GitHubUser
  stats: GitHubStats
  gitMoney?: number | null
}
