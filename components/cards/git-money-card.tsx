"use client"

import { useId, type CSSProperties } from "react"
import { gitMoneyCurrency } from "@/lib/git-money"
import { CardCount } from "./card-count"
import { HighlightCard } from "./highlight-card"
import styles from "./git-money-card.module.css"

export function GitMoneyCard({ worth }: { worth: number }) {
  const disclaimerId = useId()
  const formattedWorth = gitMoneyCurrency.format(worth)

  return (
    <HighlightCard mode="numberhighlight_2" className={styles.card} describedBy={disclaimerId}>
      <span className="sr-only" id={disclaimerId}>A playful estimate for entertainment only.</span>
      <div className={styles.content}>
        <h2 className={styles.eyebrow} data-card-part="label">You&apos;re worth more than you think.</h2>
        <p className={styles.amount} data-card-part="metric" style={{ "--amount-length": formattedWorth.length } as CSSProperties}>
          <strong><CardCount value={worth} currency /></strong>
        </p>
        <p className={styles.subtitle} data-card-part="unit">GitHub net worth</p>
      </div>
    </HighlightCard>
  )
}
