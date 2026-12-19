import { Moon, Sun } from "lucide-react"
import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./activity-card.module.css"

export function ActivityCard({ data }: { data: GitHubData }) {
  const { stats } = data
  const weekdayPercent = Math.round(stats.weekdayPercent ?? 100)
  const shares = [
    { label: "Weekday", percent: weekdayPercent, icon: Sun, color: styles.weekday },
    { label: "Weekend", percent: 100 - weekdayPercent, icon: Moon, color: styles.weekend },
  ]

  return (
    <HighlightCard mode="numberhighlight_4">
      <h2 className={styles.heading}>Weekday vs. weekend</h2>

      <dl className={styles.shares}>
        {shares.map(({ label, percent, icon: Icon, color }) => (
          <div key={label} className={`${styles.share} ${color}`}>
            <dt className={styles.label}><Icon aria-hidden="true" />{label}</dt>
            <dd className={styles.percent}>{percent.toLocaleString()}<span>%</span></dd>
          </div>
        ))}
      </dl>

      <div className={styles.bar} aria-hidden="true">
        {shares.map(({ label, percent, color }) => (
          <div key={label} className={`${styles.segment} ${color}`} style={{ width: `${percent}%` }} />
        ))}
      </div>

      <p className={styles.peak}>
        You ship most on
        <strong>{stats.mostActiveDay || "Monday"}</strong>
      </p>
    </HighlightCard>
  )
}
