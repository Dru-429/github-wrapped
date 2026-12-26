import type { CSSProperties } from "react"
import styles from "./card-animation.module.css"

export function CardHalo({ color }: { color?: string }) {
  return (
    <div className={styles.halo} data-card-light data-card-bloom aria-hidden="true" style={{ "--card-halo": color } as CSSProperties}>
      <div data-card-drift />
    </div>
  )
}
