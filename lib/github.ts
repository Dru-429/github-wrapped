import type { ContributionDay, GitHubData, GitHubUser, GitHubStats, Repository, Language } from "./types"
import { MONTH_NAMES, WRAPPED_YEAR } from "./constants"
import { calculateGitMoney } from "./git-money"
import { getLanguageShares } from "./language-usage"
import { summarizeContributions } from "./contribution-stats"
import { fetchGitHub, getGitHubId, githubResponseError, GitHubRequestError } from "./github-request"

const GITHUB_GRAPHQL_ENDPOINT = "https://api.github.com/graphql"

type RepositoryData = {
  name: string
  stargazerCount: number
  primaryLanguage: { name: string } | null
  defaultBranchRef: { target: { history?: { totalCount: number } } } | null
}

type PublicRepositoryStars = {
  totalCount: number
  nodes: ({ id: string; stargazerCount: number } | null)[] | null
  pageInfo: { hasNextPage: boolean; endCursor: string | null }
}

const publicRepositoryFilter = "first: 100, isFork: false, visibility: PUBLIC, ownerAffiliations: [OWNER], orderBy: {field: CREATED_AT, direction: ASC}"
const publicRepositoryFields = `{
  totalCount
  nodes { id stargazerCount }
  pageInfo { hasNextPage endCursor }
}`

type WrappedUserData = {
  databaseId: number | null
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
  publicOriginalRepositories?: PublicRepositoryStars | null
  contributionsCollection: {
    contributionCalendar: { weeks: { contributionDays: ContributionDay[] }[] }
    totalCommitContributions: number
    totalIssueContributions: number
    totalPullRequestContributions: number
  }
}

export type GitHubSnapshot = {
  fetchedAt: Date
  username: string
  name: string | null
  avatarUrl: string
  favouriteLanguage: string | null
  languageDistribution: Record<string, number>
  totalCommits: number
  totalPRs: number
  totalIssues: number
  gitMoney: number | null
  weekdayDistribution: number[]
  monthlyDistribution: number[]
  favouriteWeekday: number | null
  favouriteMonth: number | null
  longestStreak: number
  activeDays: number
}

async function graphqlQuery<Result>(
  query: string,
  variables: Record<string, string>,
  signal: AbortSignal,
  optionalUserField?: string,
): Promise<Result> {
  if (!process.env.GITHUB_TOKEN) {
    throw new GitHubRequestError("GitHub GraphQL is unavailable", 503)
  }

  const response = await fetchGitHub(GITHUB_GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    signal,
  })

  const data = await response.json().catch(() => null)
  const errors: { message: string; type?: string; path?: (string | number)[] }[] = data?.errors ?? []
  if (!response.ok) {
    const rateLimited = response.status === 403 && /rate limit/i.test(data?.message ?? errors[0]?.message ?? "")
    throw githubResponseError(response, "GitHub GraphQL request failed", rateLimited)
  }
  const requiredErrors = errors.filter(({ path }) =>
    !optionalUserField || path?.[0] !== "user" || path[1] !== optionalUserField,
  )

  if (requiredErrors.length > 0) {
    const rateLimited = requiredErrors.some(({ type, message }) =>
      type === "RATE_LIMITED" || /rate limit/i.test(message),
    )
    if (rateLimited) throw githubResponseError(response, "GitHub GraphQL request failed", true)
    if (requiredErrors.every(({ type }) => type === "NOT_FOUND")) {
      throw new GitHubRequestError("GitHub user not found", 404)
    }
    throw new GitHubRequestError("GitHub GraphQL request failed", 502)
  }

  if (errors.length > 0 && optionalUserField && data.data?.user) {
    data.data.user[optionalUserField] = null
  }

  if (!data?.data) throw new GitHubRequestError("GitHub returned no GraphQL data", 502)
  return data.data
}

async function getPublicRepositoryStars(userId: string, firstPage: PublicRepositoryStars | null | undefined, signal: AbortSignal): Promise<number | null> {
  let page = firstPage
  const totalCount = page?.totalCount
  const repositories = new Set<string>()
  const cursors = new Set<string>()
  let stars = 0

  while (page?.nodes && page.pageInfo) {
    if (page.totalCount !== totalCount) return null

    for (const repo of page.nodes) {
      if (!repo?.id || repositories.has(repo.id) || !Number.isSafeInteger(repo.stargazerCount) || repo.stargazerCount < 0) {
        return null
      }
      repositories.add(repo.id)
      stars += repo.stargazerCount
    }

    if (page.pageInfo.hasNextPage === false) return repositories.size === totalCount ? stars : null

    const after = page.pageInfo.endCursor
    if (page.pageInfo.hasNextPage !== true || !after || cursors.has(after)) return null
    cursors.add(after)

    try {
      const result = await graphqlQuery<{ user: { publicOriginalRepositories: PublicRepositoryStars | null } | null }>(`
        query GetPublicRepositoryStars($userId: ID!, $after: String!) {
          user: node(id: $userId) {
            ... on User {
              publicOriginalRepositories: repositories(${publicRepositoryFilter}, after: $after) ${publicRepositoryFields}
            }
          }
        }
      `, { userId, after }, signal)
      page = result.user?.publicOriginalRepositories
    } catch (error) {
      console.warn("Could not load public repository stars for Git Money:", error)
      return null
    }
  }

  return null
}

export async function fetchGitHubGeneration(username: string, knownNodeId?: string, signal = AbortSignal.timeout(15_000)) {
  const fetchedAt = new Date()
  let userId = knownNodeId
  if (!userId) {
    const idQuery = `
      query GetUserId($userName: String!) {
        user(login: $userName) {
          id
        }
      }
    `
    const idResult = await graphqlQuery<{ user: { id: string } | null }>(idQuery, { userName: username }, signal)
    userId = idResult.user?.id
    if (!userId) throw new GitHubRequestError("GitHub user not found", 404)
  }

  const yearStart = Date.UTC(WRAPPED_YEAR, 0, 1)
  const yearEnd = Date.UTC(WRAPPED_YEAR + 1, 0, 1) - 1
  const from = new Date(yearStart).toISOString()
  const to = new Date(Math.max(yearStart, Math.min(fetchedAt.getTime(), yearEnd))).toISOString()

  const userDataQuery = `
    query GetUserData(
      $authorId: ID!,
      $from: DateTime!, $to: DateTime!,
      $since: GitTimestamp!, $until: GitTimestamp!
    ) {
      user: node(id: $authorId) {
        ... on User {
          databaseId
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
          publicOriginalRepositories: repositories(${publicRepositoryFilter}) ${publicRepositoryFields}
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
    }
  `

  const result = await graphqlQuery<{ user: WrappedUserData | null }>(userDataQuery, {
    authorId: userId,
    from,
    to,
    since: from,
    until: to,
  }, signal, "publicOriginalRepositories")
  const userData = result.user

  if (!userData?.login) {
    throw new GitHubRequestError("GitHub user not found", 404)
  }

  const user: GitHubUser = {
    name: userData.name || userData.login,
    login: userData.login,
    avatarUrl: userData.avatarUrl,
    bio: userData.bio || "",
    location: userData.location || "",
    followers: userData.followers?.totalCount,
    following: userData.following.totalCount,
    profileUrl: userData.url,
    createdAt: userData.createdAt,
  }

  const contributions = userData.contributionsCollection
  const calendar = contributions.contributionCalendar?.weeks?.flatMap((week) => week.contributionDays) ?? []
  const activity = summarizeContributions(calendar, from.slice(0, 10), to.slice(0, 10), userData.createdAt)
  const { stats, languageShares } = calculateStats(userData, activity)

  const stars = await getPublicRepositoryStars(userId, userData.publicOriginalRepositories, signal)
  const millisecondsPerYear = 365.2425 * 24 * 60 * 60 * 1000
  const accountAge = (Date.parse(to) - Date.parse(userData.createdAt)) / millisecondsPerYear
  const gitMoney = calculateGitMoney({
    stars,
    commits: stats.totalCommits,
    followers: userData.followers?.totalCount,
    accountAge,
  })
  const data: GitHubData = { user, stats, gitMoney }

  const { totalCommitContributions, totalIssueContributions, totalPullRequestContributions } = contributions
  const complete = activity.complete && userData.repositories.nodes?.every((repo) => repo != null) &&
    [totalCommitContributions, totalIssueContributions, totalPullRequestContributions]
      .every((count) => Number.isSafeInteger(count) && count >= 0)
  languageShares.sort((a, b) =>
    b.percentage - a.percentage || a.name.localeCompare(b.name),
  )
  const snapshot: GitHubSnapshot | null = complete ? {
    fetchedAt,
    username: userData.login,
    name: userData.name,
    avatarUrl: userData.avatarUrl,
    favouriteLanguage: languageShares[0]?.name ?? null,
    languageDistribution: Object.fromEntries(languageShares.map(({ name, percentage }) => [name, percentage])),
    totalCommits: totalCommitContributions,
    totalPRs: totalPullRequestContributions,
    totalIssues: totalIssueContributions,
    gitMoney,
    weekdayDistribution: activity.weekdayDistribution,
    monthlyDistribution: activity.monthlyDistribution,
    favouriteWeekday: activity.favouriteWeekday,
    favouriteMonth: activity.favouriteMonth,
    longestStreak: activity.longestStreak,
    activeDays: activity.activeDays,
  } : null

  return { data, githubId: getGitHubId(userData.databaseId), snapshot }
}

export async function fetchGitHubData(username: string, signal?: AbortSignal): Promise<GitHubData> {
  return (await fetchGitHubGeneration(username, undefined, signal)).data
}

function calculateStats(userData: WrappedUserData, activity: ReturnType<typeof summarizeContributions>) {
  const repos = userData.repositories.nodes ?? []
  const contributions = userData.contributionsCollection

  let repoCommitCount = 0
  const languageCounts: Record<string, number> = Object.create(null)
  const repoCommits: Repository[] = []
  const { contributionDays, longestStreak, currentStreak, monthlyDistribution: monthlyCommits, weekdayDistribution } = activity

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

  // Sort repos by commits
  repoCommits.sort((a, b) => b.commits - a.commits)
  const topRepos = repoCommits.slice(0, 5)

  // Calculate language percentages
  const languageShares = getLanguageShares(languageCounts)
  const topLanguages: Language[] = languageShares
    .map(({ name, percentage }) => ({
      name,
      percentage: Math.round(percentage),
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 5)

  // Calculate seasonal data
  const Q1 = monthlyCommits.slice(0, 3).reduce((a, b) => a + b, 0)
  const Q2 = monthlyCommits.slice(3, 6).reduce((a, b) => a + b, 0)
  const Q3 = monthlyCommits.slice(6, 9).reduce((a, b) => a + b, 0)
  const Q4 = monthlyCommits.slice(9, 12).reduce((a, b) => a + b, 0)

  const peakMonthIndex = activity.favouriteMonth ?? 0

  // Calculate weekday vs weekend from contribution data
  const weekdayTotal = weekdayDistribution.slice(0, 5).reduce((sum, count) => sum + count, 0)
  const weekendTotal = weekdayDistribution[5] + weekdayDistribution[6]
  const totalContributionsCount = weekdayTotal + weekendTotal

  let weekdayPercent = 70 // fallback
  if (totalContributionsCount > 0) {
    weekdayPercent = Math.round((weekdayTotal / totalContributionsCount) * 100)
  }

  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
  const peakDayIndex = activity.favouriteWeekday ?? 0
  const mostActiveDay = totalContributionsCount > 0 && weekdayDistribution[6] === weekdayDistribution[peakDayIndex]
    ? "Sunday"
    : dayNames[peakDayIndex]

  const stats: GitHubStats = {
    totalCommits: contributions.totalCommitContributions,
    longestStreak,
    currentStreak,
    topRepos,
    topLanguages,
    languageUsage: languageCounts,
    contributionDays,
    percentile: Math.min(99, Math.floor((contributions.totalCommitContributions / 100) * 10)),
    seasonalData: {
      Q1,
      Q2,
      Q3,
      Q4,
      peakMonth: MONTH_NAMES[peakMonthIndex].slice(0, 3),
    },
    monthlyCommits,
    linesOfCode: repoCommitCount * 25,
    prsMerged: contributions.totalPullRequestContributions,
    issuesClosed: contributions.totalIssueContributions,
    weekdayPercent,
    mostActiveDay,
  }
  return { stats, languageShares }
}
