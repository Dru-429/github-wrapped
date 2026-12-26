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
import { CardHalo } from "./card-halo"
import styles from "./result-card.module.css"

export type SummaryCardVariant = "profile" | "minimal"

type SummaryCardProps = {
  data: GitHubData
  codeAge?: number
  variant?: SummaryCardVariant
}

const integer = new Intl.NumberFormat("en-US")
const share = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })
const legendAbbreviations = new Map([
  ["JavaScript", "JS"],
  ["TypeScript", "TS"],
  ["Python", "Py"],
])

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
    <article className={styles.card} data-variant={variant} data-mode="featurevisual_3" aria-label={`${user.login}’s ${WRAPPED_YEAR} GitHub Wrapped summary`}>
      <CardHalo />
      <div className={styles.main}>
        <header data-card-part="title" className={styles.identity}>
          {isProfile && (
            <div className={styles.avatar}>
              {user.avatarUrl && user.avatarUrl !== failedAvatar ? (
                <Image src={user.avatarUrl} alt="" fill sizes="(max-width: 400px) 16.5vw, 66px" loading="eager"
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

        <div data-card-part="hero" className={styles.hero}>
          <AdaptiveText className={styles.money} value={gitMoney != null && Number.isFinite(gitMoney) && gitMoney >= 0 ? gitMoneyCurrency.format(gitMoney) : "–"} />
          {/* <p>Git Money<span className="sr-only">, entertainment estimate</span></p> */}
        </div>

        {heatmap.cells.length > 0 ? (   
          <div
            className={styles.heatmap}
            data-card-part="detail"
            style={{ "--weeks": heatmap.weeks } as CSSProperties}
            role="img"
            aria-label={`${WRAPPED_YEAR} GitHub contribution calendar, ${integer.format(heatmap.total)} recorded contributions`}
          >
            {heatmap.cells.map(({ date, count, column, row, intensity }) => (
              <span key={date} data-intensity={intensity} style={{ gridColumn: column, gridRow: row }}
                title={`${date}: ${integer.format(count)} contributions`} />
            ))}
          </div>
        ) : <p data-card-part="detail" className={styles.empty}>Contribution calendar unavailable</p>}

        <section data-card-part="detail" className={styles.languages} aria-label="Language distribution">
          {distribution.length > 0 ? (
            <>
              <div className={styles.bar} aria-hidden="true">
                {distribution.map(({ name, percentage, color }) => (
                  <span key={name} style={{ width: `${percentage}%`, backgroundColor: color }}
                    title={`${name} ${share.format(percentage)}%`} />
                ))}
              </div>
              <ul className={styles.legend} role="list">
                {distribution.map(({ name, percentage, color }, index) => {
                  const shortName = legendAbbreviations.get(name)
                  return (
                    <li className={index < 6 ? undefined : "sr-only"} key={name} title={`${name} ${share.format(percentage)}%`}>
                      <span className={styles.swatch} aria-hidden="true" style={{ backgroundColor: color }} />
                      {shortName && <span className="sr-only">{name}</span>}
                      <span className={styles.legendName} aria-hidden={shortName ? true : undefined}>{shortName ?? name}</span>{" "}
                      <span>{share.format(percentage)}%</span>
                    </li>
                  )
                })}
                {distribution.length > 6 && <li aria-hidden="true">+{distribution.length - 6} more</li>}
              </ul>
            </>
          ) : <p className={styles.empty}>No language distribution recorded</p>}
        </section>

        <dl data-card-part="detail" className={styles.pair}>
          <div className={styles.column}>
            <dt className={styles.label}>Commits this year</dt>
            <dd><AdaptiveText className={styles.commits} value={commits === null ? "–" : integer.format(commits)} /></dd>
          </div>
          <div className={styles.column}>
            <dt className={styles.label}>Code Age</dt>
            <dd><AdaptiveText className={styles.age} value={codeAge != null && Number.isFinite(codeAge) && codeAge >= 0 ? integer.format(codeAge) : "–"} /></dd>
          </div>
        </dl>

        <div data-card-part="detail" className={styles.pair}>
          <RankedList label="Top languages" items={stats.topLanguages ?? []} />
          <RankedList label="Top repositories" items={stats.topRepos ?? []} />
        </div>

        <dl data-card-part="detail" className={`${styles.pair} ${styles.activity}`} data-fit-text-group>
          <div className={styles.column}>
            <dt className={styles.label}>Peak day</dt>
            <dd><AdaptiveText className={styles.activityValue} value={favouriteDay ?? "Sunday"} /></dd>
          </div>
          <div className={styles.column}>
            <dt className={styles.label}>Peak month</dt>
            <dd><AdaptiveText className={styles.activityValue} value={peakMonth ?? "July"} /></dd>
          </div>
        </dl>

        <footer data-card-part="detail" className={styles.caption}>githubrapped.vercel.app</footer>
      </div>
      <BrandingStripe compact />
    </article>
  )
}

export default ResultCard
