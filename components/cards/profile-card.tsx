"use client"

import { useState, type CSSProperties } from "react"
import Image from "next/image"
import { Github } from "lucide-react"
import { WRAPPED_YEAR } from "@/lib/constants"
import type { GitHubData } from "@/lib/types"
import highlightStyles from "./highlight-card.module.css"
import styles from "./profile-card.module.css"

export function ProfileCard({ data }: { data: GitHubData }) {
  const { user } = data
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null)
  const name = user.name?.trim() || user.login
  const location = user.location?.trim() || "Planet Earth"

  return (
    <article className={styles.ticket} data-mode="featurevisual_2">
      <div className={highlightStyles.grain} aria-hidden="true" />

      <div className={styles.profile}>
        <div className={styles.portrait}>
          <div className={styles.portraitImage}>
            {user.avatarUrl && user.avatarUrl !== failedAvatar ? (
              <Image
                src={user.avatarUrl}
                alt={`${name}’s GitHub avatar`}
                fill
                sizes="(max-width: 400px) 68vw, 272px"
                onError={() => setFailedAvatar(user.avatarUrl)}
              />
            ) : (
              <Github className={styles.portraitFallback} aria-hidden="true" />
            )}
          </div>
        </div>

        <div className={styles.details}>
          <h2
            className={styles.name}
            title={name}
            style={{ "--name-length": Array.from(name).length } as CSSProperties}
          >
            {name}
          </h2>
          <p className={styles.handle} title={user.login}>{user.login}</p>

          <dl className={styles.metrics}>
            <div className={styles.metric}>
              <dt>Followers</dt>
              <dd>{user.followers.toLocaleString()}</dd>
            </div>
            <div className={styles.metric}>
              <dt>Following</dt>
              <dd>{(user.following ?? 0).toLocaleString()}</dd>
            </div>
          </dl>

          <p className={styles.location} title={location}>{location}</p>
        </div>
      </div>

      <div className={styles.strip}>
        <div className={styles.logo} aria-hidden="true" />
        <div className={styles.stripText}>
          <span>GitHub Wrapped</span>
          <span className={styles.stripRule} aria-hidden="true" />
          <span>{WRAPPED_YEAR}</span>
        </div>
      </div>
    </article>
  )
}
