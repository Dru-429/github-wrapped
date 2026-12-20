"use client"

import type { CSSProperties } from "react"
import { useEffect, useId, useState } from "react"
import { animate, useReducedMotion } from "framer-motion"
import { HighlightCard } from "./highlight-card"
import styles from "./git-money-card.module.css"

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export function GitMoneyCard({ worth }: { worth: number }) {
  const [count, setCount] = useState(0)
  const reducedMotion = useReducedMotion()
  const disclaimerId = useId()
  const formattedWorth = currency.format(worth)

  useEffect(() => {
    if (reducedMotion) return

    const animation = animate(0, worth, {
      delay: 0.2,
      duration: 1.1,
      ease: "easeOut",
      onUpdate: (value) => setCount(Math.min(worth - 1, Math.round(value))),
      onComplete: () => setCount(worth),
    })

    return () => animation.stop()
  }, [reducedMotion, worth])

  return (
    <HighlightCard mode="numberhighlight_2" className={styles.card} describedBy={disclaimerId}>
      <span className="sr-only" id={disclaimerId}>A playful estimate for entertainment only.</span>
      <div className={styles.content} data-counting={!reducedMotion && count < worth}>
        <h2 className={styles.eyebrow}>You&apos;re worth more than you think.</h2>
        <p className={styles.amount} style={{ "--amount-length": formattedWorth.length } as CSSProperties}>
          <strong className={styles.finalAmount}>{formattedWorth}</strong>
          <strong className={styles.count} aria-hidden="true">{currency.format(count)}</strong>
        </p>
        <p className={styles.subtitle}>GitHub net worth</p>
      </div>
    </HighlightCard>
  )
}
