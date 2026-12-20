import { WRAPPED_YEAR } from "@/lib/constants"
import type { CodeAgeResult } from "@/lib/code-age"
import { NumberHighlightCard } from "./number-highlight-card"
import styles from "./code-age-card.module.css"

export function CodeAgeCard({ result, createdAt }: { result: CodeAgeResult; createdAt?: string }) {
  const joined = createdAt ? new Date(createdAt) : null
  const yearEnd = Date.UTC(WRAPPED_YEAR + 1, 0, 1) - 1
  const asOf = new Date(Math.min(Date.now(), yearEnd))
  let accountTenure: string | undefined

  if (joined && joined.getTime() <= asOf.getTime()) {
    const anniversaryPending = asOf.toISOString().slice(5, 10) < joined.toISOString().slice(5, 10)
    const years = asOf.getUTCFullYear() - joined.getUTCFullYear() - Number(anniversaryPending)
    accountTenure = years === 0 ? "less than a year ago" : `${years} ${years === 1 ? "year" : "years"} ago`
  }

  return (
    <NumberHighlightCard
      mode="numberhighlight_1"
      className={styles.card}
      eyebrow="Your code age"
      value={result.age}
      description={
        <>
          <strong className={styles.personality}>{result.personality}</strong>
          <span>{result.description}</span>
          {accountTenure && <span className={styles.tenure}>U joined GitHub {accountTenure}, let&apos;s keep building :)</span>}
        </>
      }
      supportingText="Based on the languages you coded in this year."
    />
  )
}
