import Image from "next/image"
import { HighlightCard } from "./highlight-card"
import styles from "./thanks-card.module.css"

export function ThanksCard() {
  return (
    <HighlightCard mode="numberhighlight_1" className={styles.card}>
      <div className={styles.story}>
        <div className={styles.hero}>
          <h2 className={styles.heading}>Thank You</h2>
          <Image
            src="/assets/thanksbg.png"
            alt="Black Porsche 911 GT3 RS with red accents in profile"
            width={1280}
            height={720}
            unoptimized
            className={styles.car}
          />
        </div>
        <p className={styles.description}>
          No matter <strong>early 80s</strong> to the <strong>early 2010s.</strong>
        </p>
      </div>
    </HighlightCard>
  )
}
