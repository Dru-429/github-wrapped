"use client"

import { useState, type CSSProperties } from "react"
import Image from "next/image"
import { Github } from "lucide-react"
import { WRAPPED_YEAR } from "@/lib/constants"
import type { GitHubData } from "@/lib/types"
import highlightStyles from "./highlight-card.module.css"
import styles from "./profile-card.module.css"

const stripGradients = [
  "linear-gradient(180deg, #ba9bf4, #c6baf2 39%, #bccce7 56%, #ffe081 81%, #ffd66d)",
  "linear-gradient(180deg, #d8f2dc, #b5e2f4 33%, #b5c8f8 61%, #d0b0f2)",
  "linear-gradient(180deg, #f5d77e, #e9efb9 34%, #b6e1ed 63%, #c5e880)",
  "linear-gradient(180deg, #ffc38c, #f3b5b8 38%, #ddbbec 67%, #af9bef)",
  "linear-gradient(180deg, #a3bbf7, #b2d9f8 39%, #c7ebdd 65%, #f9e7a9)",
]

export function getRandomProfileStripGradient() {
  return stripGradients[Math.floor(Math.random() * stripGradients.length)]
}

export function ProfileCard({ data, stripGradient }: { data: GitHubData; stripGradient: string }) {
  const { user } = data
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null)
  const name = user.name?.trim() || user.login
  const location = user.location?.trim() || ""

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

      <div className={styles.strip} style={{ backgroundImage: stripGradient }}>
        <div className={styles.logo} aria-hidden="true" />
        <div className={styles.stripText}>
          <span className="font-bold">GitHub Wrapped</span>
          <span className={styles.stripRule} aria-hidden="true" />
          <span className="font-semibold">{WRAPPED_YEAR}</span>
        </div>
      </div>
    </article>
  )
}
