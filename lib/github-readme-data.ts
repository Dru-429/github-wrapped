import { fetchGitHubGeneration } from "./github"
import { fetchGitHub, getGitHubId, githubResponseError, GitHubRequestError } from "./github-request"

export type ReadmeGitHubData = {
  name: string
  bio: string
  profileUrl: string
  topLangs: string[]
  topRepoNames: string[]
  reposCount: number
  contributedCount: number
  totalStarsCount: number
  totalCommitsCount: number
  totalFollowersCount: number
  totalLinesOfCodeCount: number
}

type PublicUser = {
  id: number
  node_id: string
  login: string
  name: string | null
  bio: string | null
  html_url: string
  public_repos: number
  followers: number
}

type PublicRepository = { name: string; language: string | null; stargazers_count: number }

async function restRequest<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetchGitHub(`https://api.github.com${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const rateLimited = response.status === 403 && /rate limit/i.test(body?.message ?? "")
    throw githubResponseError(response, "GitHub REST request failed", rateLimited)
  }
  return response.json()
}

export async function fetchReadmeGitHubData(username: string) {
  const signal = AbortSignal.timeout(8_000)
  let user: PublicUser
  try {
    user = await restRequest<PublicUser>(`/users/${encodeURIComponent(username)}`, signal)
  } catch (error) {
    if (error instanceof GitHubRequestError && error.status === 404) throw error
    const generation = await fetchGitHubGeneration(username).catch((fallbackError: unknown) => {
      throw error instanceof GitHubRequestError && error.status === 429 ? error : fallbackError
    })
    const { user, stats } = generation.data
    const data: ReadmeGitHubData = {
      name: user.name,
      bio: user.bio,
      profileUrl: user.profileUrl,
      topLangs: stats.topLanguages.map(({ name }) => name),
      topRepoNames: stats.topRepos.map(({ name }) => name),
      reposCount: stats.topRepos.length,
      contributedCount: Math.round(stats.topRepos.length * 1.4),
      totalStarsCount: stats.topRepos.reduce((sum, repo) => sum + repo.stars, 0),
      totalCommitsCount: stats.totalCommits,
      totalFollowersCount: user.followers ?? 0,
      totalLinesOfCodeCount: stats.linesOfCode || stats.totalCommits * 25,
    }
    return { data, githubId: generation.githubId, loadSnapshot: () => generation.snapshot }
  }

  // Preserve the README template's existing REST-based display values.
  const repoData = await restRequest<PublicRepository[]>(`/users/${encodeURIComponent(user.login)}/repos?sort=updated&per_page=30`, signal)
    .catch(() => null)
  const repos = Array.isArray(repoData) ? repoData : null
  const languageCounts = new Map<string, number>()
  for (const { language } of repos ?? []) {
    if (language) languageCounts.set(language, (languageCounts.get(language) ?? 0) + 1)
  }
  const totalCommitsCount = repos ? (user.public_repos || 10) * 22 : 0
  const data: ReadmeGitHubData = {
    name: user.name || user.login || username,
    bio: user.bio || "",
    profileUrl: user.html_url || `https://github.com/${username}`,
    topLangs: [...languageCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name]) => name),
    topRepoNames: repos?.slice(0, 5).map(({ name }) => name) ?? [],
    reposCount: user.public_repos ?? 0,
    contributedCount: Math.round((user.public_repos ?? 0) * 1.3),
    totalStarsCount: repos?.reduce((sum, repo) => sum + repo.stargazers_count, 0) ?? 0,
    totalCommitsCount,
    totalFollowersCount: user.followers ?? 0,
    totalLinesOfCodeCount: totalCommitsCount * 45,
  }
  const githubId = getGitHubId(user.id)
  return {
    data,
    githubId,
    loadSnapshot: async () => {
      const generation = await fetchGitHubGeneration(user.login, user.node_id)
      return generation.githubId === githubId ? generation.snapshot : null
    },
  }
}
