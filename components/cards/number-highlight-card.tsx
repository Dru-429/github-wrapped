import type { CSSProperties, ReactNode } from "react"
import { HighlightCard } from "./highlight-card"
import styles from "./highlight-card.module.css"

type NumberHighlightCardProps = {
  mode: "numberhighlight_1" | "numberhighlight_2"
  eyebrow: string
  value: number
  unit?: string
  description: ReactNode
  className?: string
  supportingText?: string
}

export function NumberHighlightCard({ mode, eyebrow, value, unit, description, className, supportingText }: NumberHighlightCardProps) {
  const formattedValue = value.toLocaleString()

  return (
    <HighlightCard mode={mode} className={className}>
      <h2 className={styles.eyebrow}>{eyebrow}</h2>
      <p className={styles.metric}>
        <strong className={styles.value} style={{ "--value-length": formattedValue.length } as CSSProperties}>
          {formattedValue}
        </strong>
        {unit && <span className={styles.description}>{unit}</span>}
      </p>
      <p className={styles.supportingText}>{description}</p>
      {supportingText && <p className={styles.supportingText}>{supportingText}</p>}
    </HighlightCard>
  )
}
