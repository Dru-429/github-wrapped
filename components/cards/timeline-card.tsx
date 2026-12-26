import { MONTH_NAMES } from "@/lib/constants"
import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./timeline-card.module.css"

export function TimelineCard({ data }: { data: GitHubData }) {
  const { seasonalData, monthlyCommits } = data.stats
  const quarters = [
    { label: "Q1", months: "Jan–Mar", activity: seasonalData.Q1 },
    { label: "Q2", months: "Apr–Jun", activity: seasonalData.Q2 },
    { label: "Q3", months: "Jul–Sep", activity: seasonalData.Q3 },
    { label: "Q4", months: "Oct–Dec", activity: seasonalData.Q4 },
  ]
  const peakQuarterActivity = Math.max(...quarters.map(({ activity }) => activity))
  const peakMonthIndex = MONTH_NAMES.findIndex((month) => month === seasonalData.peakMonth || month.slice(0, 3) === seasonalData.peakMonth)
  const monthlyTotal = monthlyCommits?.reduce((sum, activity) => sum + activity, 0) ?? 0
  const peakMonthActivity = monthlyCommits?.[peakMonthIndex]
  const peakMonthPercent = monthlyTotal > 0 && peakMonthActivity !== undefined
    ? Math.round((peakMonthActivity / monthlyTotal) * 100)
    : null

  return (
    <HighlightCard mode="numberhighlight_4">
      <div className={styles.timeline}>
        <dl className={styles.summary}>
          <dt data-card-part="label" className={styles.label}>Peak Month</dt>
          <dd data-card-part="metric" className={styles.value}>{MONTH_NAMES[peakMonthIndex] || seasonalData.peakMonth || "–"}</dd>
          {peakMonthPercent !== null && (
            <dd data-card-part="support" className={styles.description}>Almost <strong>{peakMonthPercent}%</strong> of total activity lies here.</dd>
          )}
        </dl>

        <ol className={styles.quarters} aria-label="Quarterly activity" role="list">
          {quarters.map(({ label, months, activity }) => (
            <li data-card-part="row" key={label} className={styles.quarter}>
              <div className={styles.quarterDetail}>
                <span className={styles.quarterLabel}><strong>{label}</strong> {months}</span>
                <strong className={styles.count}>{activity.toLocaleString()}</strong>
              </div>
              <div className={styles.track} aria-hidden="true">
                <div data-card-part="bar" className={styles.fill} style={{ width: `${(activity / Math.max(peakQuarterActivity, 1)) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>

      </div>
    </HighlightCard>
  )
}
