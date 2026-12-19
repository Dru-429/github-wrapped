import type { CSSProperties } from "react"
import { Atom, Binary, Bird, Braces, CodeXml, Coffee, Cog, Database, Gem, Hash, Layers3, Palette, Terminal, Worm, Zap, type LucideIcon } from "lucide-react"
import { LANGUAGE_COLORS, WRAPPED_YEAR } from "@/lib/constants"
import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./top-languages-card.module.css"

type CoverArtwork = {
  icon: LucideIcon
  monogram?: string
  darkInk?: boolean
}

const languageArtwork = new Map<string, CoverArtwork>([
  ["TypeScript", { icon: Braces, monogram: "TS" }],
  ["JavaScript", { icon: Braces, monogram: "JS", darkInk: true }],
  ["Python", { icon: Worm }],
  ["Java", { icon: Coffee }],
  ["Go", { icon: Zap, darkInk: true }],
  ["Rust", { icon: Cog, darkInk: true }],
  ["Ruby", { icon: Gem }],
  ["C", { icon: Binary }],
  ["C++", { icon: Binary, darkInk: true }],
  ["C#", { icon: Hash }],
  ["Swift", { icon: Bird, darkInk: true }],
  ["Kotlin", { icon: Layers3 }],
  ["HTML", { icon: CodeXml }],
  ["CSS", { icon: Palette }],
  ["Shell", { icon: Terminal, darkInk: true }],
  ["SQL", { icon: Database }],
  ["React", { icon: Atom, darkInk: true }],
])

export function TopLanguagesCard({ data }: { data: GitHubData }) {
  const languages = (data.stats.topLanguages ?? []).slice(0, 4)

  return (
    <HighlightCard mode="rankedlist_4">
      <h2 className={styles.heading}>Your top languages</h2>

      {languages.length > 0 ? (
        <>
          <div className={styles.collage} data-count={languages.length} aria-hidden="true">
            {languages.map(({ name }) => {
              const { icon: Icon, monogram, darkInk } = languageArtwork.get(name) ?? { icon: CodeXml }
              const color = Object.hasOwn(LANGUAGE_COLORS, name) ? LANGUAGE_COLORS[name] : "#6c56a7"

              return (
                <div
                  key={name}
                  className={styles.cover}
                  data-monogram={monogram}
                  data-ink={darkInk ? "dark" : undefined}
                  style={{ "--cover-color": color } as CSSProperties}
                >
                  <Icon className={styles.coverIcon} strokeWidth={1.75} />
                  {monogram && <span className={styles.monogram}>{monogram}</span>}
                </div>
              )
            })}
          </div>

          <ol className={styles.ranks}>
            {languages.map(({ name }, index) => (
              <li key={name}>
                <span className={styles.rank} aria-hidden="true">{index + 1}</span>
                <span>{name}</span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className={styles.empty}>No languages recorded for {WRAPPED_YEAR} repository commits.</p>
      )}
    </HighlightCard>
  )
}
