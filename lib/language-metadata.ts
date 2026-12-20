type LanguageMetadata = {
  bgcolor: string
  colorName: string
  logo: string
  releasedYear: number
  users: string | null
}

// The user counts come from the supplied ranking. Shell uses GNU Bash
// as its representative, and PL/pgSQL uses the PostgreSQL logo.
const devicon = "/assets/devicon"

export const LANGUAGE_METADATA: Readonly<Record<string, LanguageMetadata>> = {
  JavaScript: { bgcolor: "#f0db4f", colorName: "Yellow", logo: `${devicon}/javascript-original.svg`, releasedYear: 1995, users: "6.16M" },
  Python: { bgcolor: "#182e53", colorName: "Navy", logo: `${devicon}/python-original.svg`, releasedYear: 1991, users: "4.51M" },
  TypeScript: { bgcolor: "#007acc", colorName: "Blue", logo: `${devicon}/typescript-original.svg`, releasedYear: 2012, users: "3.03M" },
  Shell: { bgcolor: "#a6df88", colorName: "Light green", logo: `${devicon}/bash-original.svg`, releasedYear: 1989, users: "2.35M" },
  Java: { bgcolor: "#f8dfc4", colorName: "Peach", logo: `${devicon}/java-original.svg`, releasedYear: 1995, users: "1.06M" },
  "C++": { bgcolor: "#b4ddf2", colorName: "Light blue", logo: `${devicon}/cplusplus-original.svg`, releasedYear: 1985, users: "931K" },
  C: { bgcolor: "#ccd7ff", colorName: "Periwinkle", logo: `${devicon}/c-original.svg`, releasedYear: 1972, users: "875K" },
  PowerShell: { bgcolor: "#b7e2f5", colorName: "Sky blue", logo: `${devicon}/powershell-original.svg`, releasedYear: 2006, users: "669K" },
  PHP: { bgcolor: "#c7bde9", colorName: "Lavender", logo: `${devicon}/php-original.svg`, releasedYear: 1995, users: "548K" },
  "C#": { bgcolor: "#e2c5ef", colorName: "Lilac", logo: `${devicon}/csharp-original.svg`, releasedYear: 2000, users: "526K" },
  Kotlin: { bgcolor: "#251c49", colorName: "Deep violet", logo: `${devicon}/kotlin-original.svg`, releasedYear: 2016, users: "464K" },
  PLpgSQL: { bgcolor: "#b9d8ec", colorName: "Pale blue", logo: `${devicon}/postgresql-original.svg`, releasedYear: 1998, users: "421K" },
  Swift: { bgcolor: "#ffd0a6", colorName: "Apricot", logo: `${devicon}/swift-original.svg`, releasedYear: 2014, users: "396K" },
  Ruby: { bgcolor: "#fac3c4", colorName: "Rose", logo: `${devicon}/ruby-original.svg`, releasedYear: 1995, users: "378K" },
  Go: { bgcolor: "#14354b", colorName: "Deep teal", logo: `${devicon}/go-original-wordmark.svg`, releasedYear: 2009, users: "370K" },
  Rust: { bgcolor: "#ef946a", colorName: "Copper", logo: `${devicon}/rust-original.svg`, releasedYear: 2015, users: null },
}
