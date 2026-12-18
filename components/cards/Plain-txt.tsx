"use client"

import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./highlight-card.module.css"

export function PlainTxt({ data }: { data: GitHubData }) {
  const commits = data.stats.totalCommits ?? 0
  const commitLabel = commits === 1 ? "commit" : "commits"

  return (
    <HighlightCard mode="sentencehighlight_4">
      <h2 className={styles.statement}>
        You made <strong>{commits.toLocaleString()}</strong> {commitLabel} this year.
      </h2>
      <p className={styles.description}>Can you guess your top repositories?</p>
    </HighlightCard>
  )
}
