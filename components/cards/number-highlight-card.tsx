import type { CSSProperties, ReactNode } from "react"
import { HighlightCard } from "./highlight-card"
import { CardCount } from "./card-count"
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
      <h2 className={styles.eyebrow} data-card-part="label">{eyebrow}</h2>
      <p className={styles.metric}>
        <strong className={styles.value} data-card-part="metric" style={{ "--value-length": formattedValue.length } as CSSProperties}>
          <CardCount value={value} />
        </strong>
        {unit && <span className={styles.description} data-card-part="unit">{unit}</span>}
      </p>
      <p className={styles.supportingText} data-card-part="support">{description}</p>
      {supportingText && <p className={styles.supportingText} data-card-part="support">{supportingText}</p>}
    </HighlightCard>
  )
}
