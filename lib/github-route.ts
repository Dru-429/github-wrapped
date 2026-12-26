import { NextResponse } from "next/server"
import { GitHubRequestError, parseGitHubUsername } from "./github-request"

export async function readGitHubUsername(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  return body && typeof body === "object" && "username" in body ? parseGitHubUsername(body.username) : null
}

export function githubErrorResponse(error: unknown) {
  if (error instanceof GitHubRequestError) {
    return NextResponse.json({ error: error.message }, {
      status: error.status,
      headers: error.retryAfter ? { "Retry-After": error.retryAfter } : undefined,
    })
  }

  console.error("GitHub generation failed:", error)
  return NextResponse.json({ error: "Failed to fetch GitHub data" }, { status: 500 })
}
