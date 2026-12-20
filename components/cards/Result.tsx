"use client"

import { useState, type CSSProperties } from "react"
import Image from "next/image"
import { UserRound } from "lucide-react"
import { WRAPPED_YEAR } from "@/lib/constants"
import { gitMoneyCurrency } from "@/lib/git-money"
import { getContributionHeatmap, getLanguageDistribution, getSummaryActivity } from "@/lib/summary-card-data"
import type { GitHubData } from "@/lib/types"
import { AdaptiveText } from "./adaptive-text"
import { BrandingStripe } from "./branding-stripe"
import styles from "./result-card.module.css"

export type SummaryCardVariant = "profile" | "minimal"

type SummaryCardProps = {
  data: GitHubData
  codeAge?: number
  variant?: SummaryCardVariant
}

const integer = new Intl.NumberFormat("en-US")
const share = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

function RankedList({ label, items }: { label: string; items: readonly { name: string }[] }) {
  return (
    <div className={styles.column}>
      <h3 className={styles.label}>{label}</h3>
      {items.length > 0 ? (
        <ol className={styles.ranked} role="list">
          {items.slice(0, 3).map(({ name }, index) => (
            <li key={name}>
              <span aria-hidden="true">{index + 1}.</span>
              <strong title={name}>{name}</strong>
            </li>
          ))}
        </ol>
      ) : <p className={styles.empty}>None recorded</p>}
    </div>
  )
}

export function ResultCard({ data, codeAge, variant = "profile" }: SummaryCardProps) {
  const { user, stats, gitMoney } = data
  const [failedAvatar, setFailedAvatar] = useState<string>()
  const displayName = user.name?.trim() || user.login
  const isProfile = variant === "profile"
  const commits = Number.isFinite(stats.totalCommits) && stats.totalCommits >= 0 ? stats.totalCommits : null
  const heatmap = getContributionHeatmap(stats.contributionDays)
  const distribution = getLanguageDistribution(stats.languageUsage)
  const { favouriteDay, peakMonth } = getSummaryActivity(stats, heatmap.total > 0)

  return (
    <article className={styles.card} data-variant={variant} aria-label={`${user.login}’s ${WRAPPED_YEAR} GitHub Wrapped summary`}>
      <div className={styles.main}>
        <header className={styles.identity}>
          {isProfile && (
            <div className={styles.avatar}>
              {user.avatarUrl && user.avatarUrl !== failedAvatar ? (
                <Image src={user.avatarUrl} alt="" fill sizes="(max-width: 400px) 14vw, 56px" loading="eager"
                  onError={() => setFailedAvatar(user.avatarUrl)} />
              ) : <UserRound aria-hidden="true" />}
            </div>
          )}
          <div className={styles.user}>
            <h2 className={styles.name} title={isProfile ? displayName : user.login}>
              {isProfile ? displayName : <AdaptiveText value={`@${user.login}`} />}
            </h2>
            {isProfile && (
              <p className={styles.handle}><AdaptiveText value={`@${user.login}`} /></p>
            )}
          </div>
        </header>

        <div className={styles.hero}>
          <AdaptiveText className={styles.commits} value={commits === null ? "–" : integer.format(commits)} />
          <p>{commits === 1 ? "commit" : "commits"} this year.</p>
        </div>

        {heatmap.cells.length > 0 ? (
          <div
            className={styles.heatmap}
            style={{ "--weeks": heatmap.weeks } as CSSProperties}
            role="img"
            aria-label={`${WRAPPED_YEAR} GitHub contribution calendar, ${integer.format(heatmap.total)} recorded contributions`}
          >
            {heatmap.cells.map(({ date, count, column, row, intensity }) => (
              <span key={date} data-intensity={intensity} style={{ gridColumn: column, gridRow: row }}
                title={`${date}: ${integer.format(count)} contributions`} />
            ))}
          </div>
        ) : <p className={styles.empty}>Contribution calendar unavailable</p>}

        <section className={styles.languages} aria-label="Language distribution">
          <h3 className={styles.label}>Language distribution</h3>
          {distribution.length > 0 ? (
            <>
              <div className={styles.bar} aria-hidden="true">
                {distribution.map(({ name, percentage, color }) => (
                  <span key={name} style={{ width: `${percentage}%`, backgroundColor: color }}
                    title={`${name} ${share.format(percentage)}%`} />
                ))}
              </div>
              <ul className={styles.legend} role="list">
                {distribution.map(({ name, percentage, color }, index) => (
                  <li className={index < 6 ? undefined : "sr-only"} key={name} title={name}>
                    <span aria-hidden="true" style={{ backgroundColor: color }} />
                    {name} {share.format(percentage)}%
                  </li>
                ))}
                {distribution.length > 6 && <li aria-hidden="true">+{distribution.length - 6} more</li>}
              </ul>
            </>
          ) : <p className={styles.empty}>No language distribution recorded</p>}
        </section>

        <dl className={styles.pair}>
          <div className={styles.column}>
            <dt className={styles.label}>Git Money<span className="sr-only">, entertainment estimate</span></dt>
            <dd><AdaptiveText className={styles.money} value={gitMoney != null && Number.isFinite(gitMoney) && gitMoney >= 0 ? gitMoneyCurrency.format(gitMoney) : "–"} /></dd>
          </div>
          <div className={styles.column}>
            <dt className={styles.label}>Code Age</dt>
            <dd><AdaptiveText className={styles.age} value={codeAge != null && Number.isFinite(codeAge) && codeAge >= 0 ? integer.format(codeAge) : "–"} /></dd>
          </div>
        </dl>

        <div className={`${styles.pair} ${styles.rankings}`}>
          <RankedList label="Top languages" items={stats.topLanguages ?? []} />
          <RankedList label="Top repositories" items={stats.topRepos ?? []} />
        </div>

        <dl className={`${styles.pair} ${styles.activity}`}>
          <div className={styles.column}>
            <dt className={styles.label}>Favourite day</dt>
            <dd><AdaptiveText className={styles.day} value={favouriteDay ?? "–"} /></dd>
            {favouriteDay && <dd className={styles.caption}>Most active day</dd>}
          </div>
          <div className={styles.column}>
            <dt className={styles.label}>Peak month</dt>
            <dd><AdaptiveText className={styles.month} value={peakMonth ?? "–"} /></dd>
            {peakMonth && <dd className={styles.caption}>Most active month</dd>}
          </div>
        </dl>

        <footer className={styles.caption}>githubrapped.vercel.app</footer>
      </div>
      <BrandingStripe compact />
    </article>
  )
}

export default ResultCard
