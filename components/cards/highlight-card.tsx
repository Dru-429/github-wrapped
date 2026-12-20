import type { ReactNode } from "react"
import { Github } from "lucide-react"
import styles from "./highlight-card.module.css"

type HighlightCardProps = {
  mode: "numberhighlight_1" | "numberhighlight_2" | "numberhighlight_3" | "numberhighlight_4" | "sentencehighlight_1" | "sentencehighlight_2" | "sentencehighlight_4" | "rankedlist_2" | "rankedlist_4"
  className?: string
  describedBy?: string
  children: ReactNode
}

export function HighlightCard({ mode, className, describedBy, children }: HighlightCardProps) {
  return (
    <article className={className ? `${styles.card} ${className}` : styles.card} data-mode={mode} aria-describedby={describedBy}>
      <div className={styles.light} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.content}>{children}</div>

      <footer className={styles.footer}>
        <Github size={16} aria-hidden="true" />
        <span>GitHub Wrapped</span>
      </footer>
    </article>
  )
}
