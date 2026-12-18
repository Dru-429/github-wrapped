"use client"

import { HighlightCard } from "./highlight-card"
import styles from "./highlight-card.module.css"

export function PlainTxt2() {
  return (
    <HighlightCard mode="sentencehighlight_2">
      <h2 className={styles.statement}>Code like yours can’t be defined.</h2>
      <p className={styles.description}>But let’s try this year anyway.</p>
    </HighlightCard>
  )
}
