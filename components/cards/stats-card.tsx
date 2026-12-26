import type { CSSProperties } from "react"
import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./stats-card.module.css"

export function StatsCard({ data }: { data: GitHubData }) {
  const { stats } = data
  const items = [
    { label: "Issues Closed", value: stats.issuesClosed ?? 0 },
    { label: "PRs Merged", value: stats.prsMerged ?? 0 },
    { label: "Lines Written", value: stats.linesOfCode ?? 0 },
    { label: "Commits", value: stats.totalCommits ?? 0 },
  ]

  return (
    <HighlightCard mode="sentencehighlight_1">
      <h2 data-card-part="title" className={styles.heading}>Your top contributions</h2>

      <dl className={styles.stats}>
        {items.map(({ label, value }) => {
          const formatted = value.toLocaleString()

          return (
            <div data-card-part="row" key={label} className={styles.stat}>
              <dt className={styles.label}>{label}</dt>
              <dd className={styles.value} style={{ "--value-length": formatted.length } as CSSProperties}>
                {formatted}
              </dd>
            </div>
          )
        })}
      </dl>
    </HighlightCard>
  )
}
