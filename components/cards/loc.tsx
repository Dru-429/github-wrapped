"use client"

import type { GitHubData } from "@/lib/types"
import { NumberHighlightCard } from "./number-highlight-card"

export function LOCCard({ data }: { data: GitHubData }) {
  return (
    <NumberHighlightCard
      mode="numberhighlight_2"
      eyebrow="Look what you built"
      value={data.stats.linesOfCode ?? 0}
      unit="Lines of code"
      description="Estimated from commits to your repositories."
    />
  )
}
