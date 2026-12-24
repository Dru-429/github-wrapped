import type { ReactNode } from "react"
import { HighlightCard } from "./highlight-card"
import styles from "./highlight-card.module.css"

type StoryCardProps = {
  mode: "numberhighlight_3" | "sentencehighlight_1" | "sentencehighlight_2" | "sentencehighlight_4"
  headline: ReactNode
  supportingText: string
  palette?: "lime" | "coral" | "lavender"
  background?: "habits" | "age"
}

export function StoryCard({ mode, headline, supportingText, palette, background }: StoryCardProps) {
  const className = [palette && styles[palette], background && styles[background]].filter(Boolean).join(" ")

  return (
    <HighlightCard mode={mode} className={className}>
      <h2 className={styles.statement}>{headline}</h2>
      <p className={styles.description}>{supportingText}</p>
    </HighlightCard>
  )
}
