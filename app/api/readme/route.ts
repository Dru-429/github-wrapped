import { NextResponse } from "next/server"
import { scheduleGitHubPersistence } from "@/lib/github-persistence"
import { fetchReadmeGitHubData } from "@/lib/github-readme-data"
import { githubErrorResponse, readGitHubUsername } from "@/lib/github-route"

export const maxDuration = 60

export async function POST(request: Request) {
  const username = await readGitHubUsername(request)
  if (!username) return NextResponse.json({ error: "A valid GitHub username or profile URL is required" }, { status: 400 })

  try {
    const { data, githubId, loadSnapshot } = await fetchReadmeGitHubData(username)
    const response = NextResponse.json(data)
    scheduleGitHubPersistence(githubId, loadSnapshot)
    return response
  } catch (error) {
    return githubErrorResponse(error)
  }
}
