import { StoryCard } from "./story-card"

export function PlainTxt() {
  return (
    <StoryCard
      mode="sentencehighlight_4"
      palette="lavender"
      headline="Behind every commit is a project."
      supportingText="Can you guess your top repositories?"
    />
  )
}
