import type { CSSProperties } from "react"
import Image from "next/image"
import { Atom, CodeXml, Database, Palette, type LucideIcon } from "lucide-react"
import { LANGUAGE_COLORS, WRAPPED_YEAR } from "@/lib/constants"
import { LANGUAGE_METADATA } from "@/lib/language-metadata"
import type { GitHubData } from "@/lib/types"
import { HighlightCard } from "./highlight-card"
import styles from "./top-languages-card.module.css"

const fallbackIcons = new Map<string, LucideIcon>([
  ["CSS", Palette],
  ["SQL", Database],
  ["React", Atom],
])

export function TopLanguagesCard({ data }: { data: GitHubData }) {
  const languages = (data.stats.topLanguages ?? []).slice(0, 4)

  return (
    <HighlightCard mode="rankedlist_4">
      <h2 data-card-part="title" className={styles.heading}>Your top languages</h2>

      {languages.length > 0 ? (
        <>
          <div className={styles.collage} data-count={languages.length} aria-hidden="true">
            {languages.map(({ name }) => {
              const metadataName = name === "PL/pgSQL" ? "PLpgSQL" : name
              const language = Object.hasOwn(LANGUAGE_METADATA, metadataName) ? LANGUAGE_METADATA[metadataName] : undefined
              const fallbackColor = Object.hasOwn(LANGUAGE_COLORS, name) ? LANGUAGE_COLORS[name] : "#6c56a7"
              const FallbackIcon = fallbackIcons.get(name) ?? CodeXml

              return (
                <div
                  key={name}
                  className={styles.cover}
                  data-card-part="cover"
                  data-lettermark={name === "JavaScript" || name === "TypeScript" ? true : undefined}
                  data-ink={name === "React" ? "dark" : undefined}
                  style={{ "--cover-color": language?.bgcolor ?? fallbackColor } as CSSProperties}
                >
                  {language ? (
                    <Image src={language.logo} alt="" width={128} height={128} className={styles.coverIcon} loading="eager" unoptimized />
                  ) : (
                    <FallbackIcon className={styles.coverIcon} strokeWidth={1.75} />
                  )}
                </div>
              )
            })}
          </div>

          <ol className={styles.ranks}>
            {languages.map(({ name }, index) => (
              <li data-card-part="row" key={name}>
                <span className={styles.rank} aria-hidden="true">{index + 1}</span>
                <span>{name}</span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p data-card-part="support" className={styles.empty}>No languages recorded for {WRAPPED_YEAR} repository commits.</p>
      )}
    </HighlightCard>
  )
}
