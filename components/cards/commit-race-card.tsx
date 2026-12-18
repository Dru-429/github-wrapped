"use client"

import { WRAPPED_YEAR } from "@/lib/constants"
import type { GitHubData } from "@/lib/types"
import { NumberHighlightCard } from "./number-highlight-card"

export function CommitRaceCard({ data }: { data: GitHubData }) {
  return (
    <NumberHighlightCard
      mode="numberhighlight_1"
      eyebrow="Total commits"
      value={data.stats.totalCommits}
      description={`Recorded on your GitHub contribution graph in ${WRAPPED_YEAR}.`}
    />
  )
}
