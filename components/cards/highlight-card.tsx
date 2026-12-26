import type { ReactNode } from "react"
import { Github } from "lucide-react"
import type { CardMode } from "./card-animation-presets"
import styles from "./highlight-card.module.css"

type HighlightCardProps = {
  mode: CardMode
  motionMode?: CardMode
  className?: string
  describedBy?: string
  children: ReactNode
}

export function HighlightCard({ mode, motionMode, className, describedBy, children }: HighlightCardProps) {
  const edgeLights = mode === "sentencehighlight_2" || mode === "numberhighlight_3" || mode === "numberhighlight_4" || mode === "rankedlist_2"
  return (
    <article className={className ? `${styles.card} ${className}` : styles.card} data-mode={mode} data-motion-mode={motionMode} aria-describedby={describedBy}>
      <div className={styles.light} aria-hidden="true" data-card-light>
        {mode === "numberhighlight_1" && <div className={styles.outerWaves} data-card-drift="bottom" />}
        <div className={styles.lightField} data-card-drift />
        {(edgeLights || mode === "rankedlist_4") && (
          <div className={styles.lightDrift} data-card-drift="top">
            <div className={styles.topLight} data-card-sweep={mode !== "numberhighlight_4" ? "" : undefined} />
          </div>
        )}
        {edgeLights && (
          <div className={styles.lightDrift} data-card-drift="bottom">
            <div className={styles.bottomLight} data-card-sweep={mode !== "numberhighlight_4" ? "" : undefined} />
          </div>
        )}
        {mode === "sentencehighlight_1" && <div className={styles.arch} />}
      </div>
      <div className={styles.grain} aria-hidden="true" />
      <div className={styles.content}>{children}</div>

      <footer className={styles.footer}>
        <Github size={16} aria-hidden="true" />
        <span>GitHub Wrapped</span>
      </footer>
    </article>
  )
}
