import type { GitHubData, GitHubUser, GitHubStats, Repository, Language } from "./types"
import { WRAPPED_YEAR } from "./constants"

const GITHUB_GRAPHQL_ENDPOINT = "https://api.github.com/graphql"

type ContributionDay = { date: string; contributionCount: number }

type RepositoryData = {
  name: string
  stargazerCount: number
  primaryLanguage: { name: string } | null
  defaultBranchRef: { target: { history?: { totalCount: number } } } | null
}

type WrappedUserData = {
  name: string | null
  login: string
  avatarUrl: string
  bio: string | null
  location: string | null
  followers: { totalCount: number }
  following: { totalCount: number }
  url: string
  createdAt: string
  repositories: { nodes: (RepositoryData | null)[] | null }
  contributionsCollection: {
    contributionCalendar: { weeks: { contributionDays: ContributionDay[] }[] }
    totalCommitContributions: number
    totalIssueContributions: number
    totalPullRequestContributions: number
  }
}

async function graphqlQuery<Result>(query: string, variables: Record<string, string>): Promise<Result> {
  if (!process.env.GITHUB_TOKEN) {
    throw new Error("GITHUB_TOKEN environment variable is required for GraphQL queries")
  }

  const response = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  })

  if (!response.ok) {
    throw new Error(`GraphQL request failed: ${response.statusText}`)
  }

  const data = await response.json()

  if (data.errors) {
    console.error("[v0] GraphQL errors:", data.errors)
    throw new Error(data.errors[0].message)
  }

  return data.data
}

export async function fetchGitHubData(username: string): Promise<GitHubData> {
  try {
    // First, fetch the user's GraphQL ID
    const idQuery = `
      query GetUserId($userName: String!) {
        user(login: $userName) {
          id
        }
      }
    `
    const idResult = await graphqlQuery<{ user: { id: string } | null }>(idQuery, { userName: username })
    const userId = idResult?.user?.id

    if (!userId) {
      throw new Error("User not found")
    }

    const yearStart = Date.UTC(WRAPPED_YEAR, 0, 1)
    const yearEnd = Date.UTC(WRAPPED_YEAR + 1, 0, 1) - 1
    const from = new Date(yearStart).toISOString()
    const to = new Date(Math.max(yearStart, Math.min(Date.now(), yearEnd))).toISOString()

    const userDataQuery = `
      query GetUserData(
        $userName: String!, $authorId: ID!,
        $from: DateTime!, $to: DateTime!,
        $since: GitTimestamp!, $until: GitTimestamp!
      ) {
        user(login: $userName) {
          name
          login
          avatarUrl
          bio
          location
          followers {
            totalCount
          }
          following {
            totalCount
          }
          url
          createdAt
          repositories(first: 100, isFork: false, orderBy: {field: UPDATED_AT, direction: DESC}) {
            nodes {
              name
              stargazerCount
              primaryLanguage {
                name
              }
              defaultBranchRef {
                target {
                  ... on Commit {
                    history(first: 1, author: { id: $authorId }, since: $since, until: $until) {
                      totalCount
                    }
                  }
                }
              }
            }
          }
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              weeks {
                contributionDays {
                  contributionCount
                  date
                }
              }
            }
            totalCommitContributions
            totalIssueContributions
            totalPullRequestContributions
          }
        }
      }
    `

    const result = await graphqlQuery<{ user: WrappedUserData | null }>(userDataQuery, {
      userName: username,
      authorId: userId,
      from,
      to,
      since: from,
      until: to,
    })
    const userData = result.user

    if (!userData) {
      throw new Error("User not found")
    }

    const user: GitHubUser = {
      name: userData.name || userData.login,
      login: userData.login,
      avatarUrl: userData.avatarUrl,
      bio: userData.bio || "",
      location: userData.location || "",
      followers: userData.followers.totalCount,
      following: userData.following.totalCount,
      profileUrl: userData.url,
      createdAt: userData.createdAt,
    }

    // Process repositories and calculate stats
    const stats = calculateStats(userData, from.slice(0, 10), to.slice(0, 10))

    return { user, stats }
  } catch (error) {
    console.error("[v0] Error fetching GitHub data:", error)
    throw error
  }
}

function calculateStats(userData: WrappedUserData, firstDay: string, lastDay: string): GitHubStats {
  const repos = userData.repositories.nodes ?? []
  const contributions = userData.contributionsCollection

  let repoCommitCount = 0
  const languageCounts: Record<string, number> = Object.create(null)
  const repoCommits: Repository[] = []
  const monthlyCommits: number[] = new Array(12).fill(0)
  const weekdayCommits: number[] = new Array(7).fill(0)

  for (const repo of repos) {
    if (!repo) continue
    const commits = repo.defaultBranchRef?.target.history?.totalCount ?? 0
    if (!commits) continue
    repoCommitCount += commits

    repoCommits.push({
      name: repo.name,
      commits,
      stars: repo.stargazerCount,
    })

    if (repo.primaryLanguage?.name) {
      languageCounts[repo.primaryLanguage.name] = (languageCounts[repo.primaryLanguage.name] || 0) + 1
    }
  }

  let longestStreak = 0
  let currentStreak = 0
  for (const week of contributions.contributionCalendar.weeks) {
    for (const day of week.contributionDays) {
      if (day.date < firstDay || day.date > lastDay) continue

      const date = new Date(day.date)
      monthlyCommits[date.getUTCMonth()] += day.contributionCount
      weekdayCommits[date.getUTCDay()] += day.contributionCount
      currentStreak = day.contributionCount > 0 ? currentStreak + 1 : 0
      longestStreak = Math.max(longestStreak, currentStreak)
    }
  }

  // Sort repos by commits
  repoCommits.sort((a, b) => b.commits - a.commits)
  const topRepos = repoCommits.slice(0, 5)

  // Calculate language percentages
  const totalRepos = Object.values(languageCounts).reduce((a, b) => a + b, 0)
  const topLanguages: Language[] = Object.entries(languageCounts)
    .map(([name, count]) => ({
      name,
      percentage: Math.round((count / totalRepos) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5)

  // Calculate seasonal data
  const Q1 = monthlyCommits.slice(0, 3).reduce((a, b) => a + b, 0)
  const Q2 = monthlyCommits.slice(3, 6).reduce((a, b) => a + b, 0)
  const Q3 = monthlyCommits.slice(6, 9).reduce((a, b) => a + b, 0)
  const Q4 = monthlyCommits.slice(9, 12).reduce((a, b) => a + b, 0)

  const peakMonthIndex = monthlyCommits.indexOf(Math.max(...monthlyCommits))
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

  // Calculate weekday vs weekend from contribution data
  const weekdayTotal = weekdayCommits[1] + weekdayCommits[2] + weekdayCommits[3] + weekdayCommits[4] + weekdayCommits[5]
  const weekendTotal = weekdayCommits[0] + weekdayCommits[6]
  const totalContributionsCount = weekdayTotal + weekendTotal

  let weekdayPercent = 70 // fallback
  if (totalContributionsCount > 0) {
    weekdayPercent = Math.round((weekdayTotal / totalContributionsCount) * 100)
  }

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const peakDayIndex = weekdayCommits.indexOf(Math.max(...weekdayCommits))
  const mostActiveDay = totalContributionsCount > 0 ? dayNames[peakDayIndex] : "Monday"

  return {
    totalCommits: contributions.totalCommitContributions,
    longestStreak,
    currentStreak,
    topRepos,
    topLanguages,
    languageUsage: languageCounts,
    percentile: Math.min(99, Math.floor((contributions.totalCommitContributions / 100) * 10)),
    seasonalData: {
      Q1,
      Q2,
      Q3,
      Q4,
      peakMonth: monthNames[peakMonthIndex],
    },
    monthlyCommits,
    linesOfCode: repoCommitCount * 25,
    prsMerged: contributions.totalPullRequestContributions,
    issuesClosed: contributions.totalIssueContributions,
    weekdayPercent,
    mostActiveDay,
  }
}
