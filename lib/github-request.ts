const LOGIN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i

export function parseGitHubUsername(input: unknown): string | null {
  if (typeof input !== "string") return null
  let login = input.trim().replace(/^@/, "")
  if (login.includes("/")) {
    try {
      const url = new URL(/^https?:\/\//i.test(login) ? login : `https://${login}`)
      if (!/^(www\.)?github\.com$/i.test(url.hostname) || url.port || url.username || url.password) return null
      const path = /^\/([^/]+)\/?$/.exec(url.pathname)
      if (!path) return null
      login = decodeURIComponent(path[1])
    } catch {
      return null
    }
  }
  return LOGIN.test(login) ? login : null
}

export class GitHubRequestError extends Error {
  constructor(message: string, readonly status: number, readonly retryAfter?: string) {
    super(message)
  }
}

export function getGitHubId(value: number | null | undefined): string | null {
  return value != null && Number.isSafeInteger(value) && value > 0 ? String(value) : null
}

export function githubResponseError(response: Response, message: string, rateLimited = false) {
  const retryAfter = response.headers.get("retry-after")
  const reset = response.headers.get("x-ratelimit-reset")
  const remaining = response.headers.get("x-ratelimit-remaining")
  if (rateLimited || response.status === 429 || (response.status === 403 && (remaining === "0" || retryAfter))) {
    const delay = retryAfter ?? (reset && Number.isFinite(Number(reset))
      ? String(Math.max(1, Math.ceil(Number(reset) - Date.now() / 1000)))
      : undefined)
    return new GitHubRequestError("GitHub API rate limit exceeded", 429, delay)
  }
  return new GitHubRequestError(message, response.status === 404 ? 404 : 502)
}

export async function fetchGitHub(url: string, options: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...options, cache: "no-store" })
  } catch {
    if (options.signal?.aborted) throw new GitHubRequestError("GitHub request timed out", 504)
    throw new GitHubRequestError("Could not reach GitHub", 502)
  }
}
