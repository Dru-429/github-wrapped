import { WRAPPED_YEAR } from "./constants"
import { LANGUAGE_METADATA } from "./language-metadata"

export interface CodeAgeResult {
  age: number
  personality: string
  description: string
  weightedReleaseYear: number
  metadataCoverage: number
}

const personalities = [
  { maxAge: 15, personality: "The Early Adopter", description: "You code like you're from the future." },
  { maxAge: 20, personality: "The Next-Gen Builder", description: "You're living on the bleeding edge." },
  { maxAge: 25, personality: "The Modern Craftsman", description: "Modern tools, classic taste." },
  { maxAge: 35, personality: "The Classic Developer", description: "You appreciate the classics." },
  { maxAge: 45, personality: "The Old-School Engineer", description: "Old-school code never dies." },
]

export function calculateCodeAge(
  languageUsage: Readonly<Record<string, number>> | undefined,
  wrappedYear = WRAPPED_YEAR,
): CodeAgeResult | null {
  if (!Number.isInteger(wrappedYear) || wrappedYear <= 0) return null

  let totalUsage = 0
  let supportedUsage = 0
  let weightedAgeSum = 0

  for (const [name, usage] of Object.entries(languageUsage ?? {})) {
    if (!Number.isFinite(usage) || usage <= 0) continue
    totalUsage += usage

    const metadataName = name === "PL/pgSQL" ? "PLpgSQL" : name
    if (!Object.hasOwn(LANGUAGE_METADATA, metadataName)) continue

    const { releasedYear } = LANGUAGE_METADATA[metadataName]
    if (!Number.isInteger(releasedYear) || releasedYear <= 0 || releasedYear > wrappedYear) continue

    supportedUsage += usage
    weightedAgeSum += (wrappedYear - releasedYear) * usage
  }

  if (supportedUsage === 0) return null

  const weightedAge = weightedAgeSum / supportedUsage
  const age = Math.round(weightedAge)
  const { personality, description } = personalities.find(({ maxAge }) => age <= maxAge) ?? {
    personality: "The Digital Ancestor",
    description: "You speak the language of legends.",
  }

  return {
    age,
    personality,
    description,
    weightedReleaseYear: wrappedYear - weightedAge,
    metadataCoverage: (supportedUsage / totalUsage) * 100,
  }
}
