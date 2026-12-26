import { Moon, Sun } from "lucide-react"
import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./weekday-weekend-card.module.css"

export function ActivitySplit({ weekdayPercent }: { weekdayPercent: number }) {
  const weekday = Math.round(weekdayPercent)
  const shares = [
    { label: "Weekday", percent: weekday, icon: Sun, color: styles.weekday },
    { label: "Weekend", percent: 100 - weekday, icon: Moon, color: styles.weekend },
  ]

  return (
    <>
      <dl data-card-part="metric" className={styles.shares}>
        {shares.map(({ label, percent, icon: Icon, color }) => (
          <div key={label} className={`${styles.share} ${color}`}>
            <dt className={styles.label}><Icon aria-hidden="true" />{label}</dt>
            <dd className={styles.percent}>{percent.toLocaleString()}<span>%</span></dd>
          </div>
        ))}
      </dl>

      <div data-card-part="bar" className={styles.bar} aria-hidden="true">
        {shares.map(({ label, percent, color }) => (
          <div key={label} className={`${styles.segment} ${color}`} style={{ width: `${percent}%` }} />
        ))}
      </div>
    </>
  )
}

export function ActivityCard({ data }: { data: GitHubData }) {
  const { stats } = data

  return (
    <HighlightCard mode="numberhighlight_4">
      <h2 data-card-part="label" className={styles.heading}>Weekday vs. weekend</h2>

      <ActivitySplit weekdayPercent={stats.weekdayPercent ?? 100} />

      <p data-card-part="support" className={styles.peak}>
        You ship most on{" "}
        <strong>{stats.mostActiveDay || "Monday"}</strong>
      </p>
    </HighlightCard>
  )
}
