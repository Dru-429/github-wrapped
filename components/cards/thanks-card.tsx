import Image from "next/image"
import { HighlightCard } from "./highlight-card"
import styles from "./thanks-card.module.css"

export function ThanksCard() {
  return (
    <HighlightCard mode="numberhighlight_1" motionMode="featurevisual_3" className={styles.card}>
      <div className={styles.story}>
        <h2 data-card-part="title" className={styles.heading}>Happy 2027</h2>
        <Image
          src="/assets/thanksbg.png"
          alt="Red Porsche 911 GT3 RS in profile"
          width={735}
          height={461}
          unoptimized
          className={styles.car}
          data-card-part="hero"
        />
        <p data-card-part="support" className={styles.description}>
          No matter how hard life went this year keep building and working until u got this <strong>SEXY PORSCHE 911 GT3 RS</strong> thanks using our site. <strong>See u in 2027.</strong>
        </p>
      </div>
    </HighlightCard>
  )
}
