import { WRAPPED_YEAR } from "@/lib/constants"
import styles from "./branding-stripe.module.css"

export const WRAPPED_STRIPE_GRADIENT = "linear-gradient(180deg, #ba9bf4, #c6baf2 39%, #bccce7 56%, #ffe081 81%, #ffd66d)"

export function BrandingStripe({ gradient = WRAPPED_STRIPE_GRADIENT, compact = false }: { gradient?: string; compact?: boolean }) {
  return (
    <div className={styles.strip} data-compact={compact || undefined} style={{ backgroundImage: gradient }}>
      <div className={styles.logo} aria-hidden="true" />
      <div className={styles.stripText}>
        <span className="font-bold">GitHub Wrapped</span>
        <span className={styles.stripRule} aria-hidden="true" />
        <span className="font-semibold">{WRAPPED_YEAR}</span>
      </div>
    </div>
  )
}
