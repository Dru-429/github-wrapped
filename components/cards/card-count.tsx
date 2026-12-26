import { gitMoneyCurrency } from "@/lib/git-money"
import styles from "./card-animation.module.css"

export function CardCount({ value, currency = false }: { value: number; currency?: boolean }) {
  return (
    <span className={styles.digits} data-card-count={value} data-card-currency={currency ? "" : undefined}>
      <span data-card-final>{currency ? gitMoneyCurrency.format(value) : value.toLocaleString()}</span>
      <span data-card-digits aria-hidden="true" />
    </span>
  )
}
