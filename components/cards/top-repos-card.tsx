import { Star } from "lucide-react"
import { WRAPPED_YEAR } from "@/lib/constants"
import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./top-repos-card.module.css"

export function TopReposCard({ data }: { data: GitHubData }) {
  const repos = (data.stats.topRepos ?? []).slice(0, 5)

  return (
    <HighlightCard mode="rankedlist_2">
      <h2 data-card-part="title" className={styles.heading}>Your top repositories</h2>

      {repos.length > 0 ? (
        <ol className={styles.ranks}>
          {repos.map(({ name, stars }, index) => (
            <li data-card-part="row" key={name} className={styles.row}>
              <span className={styles.rank} aria-hidden="true">{index + 1}</span>
              <span className={styles.name} title={name}>{name}</span>
              <span className={styles.stars}>
                <Star className={styles.starIcon} aria-hidden="true" />
                <span>
                  {stars.toLocaleString()}
                  <span className="sr-only">{stars === 1 ? " star" : " stars"}</span>
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p data-card-part="support" className={styles.empty}>No repository commits in {WRAPPED_YEAR}.</p>
      )}
    </HighlightCard>
  )
}
