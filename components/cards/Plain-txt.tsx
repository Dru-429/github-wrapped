import { StoryCard } from "./story-card"

export function PlainTxt() {
  return (
    <StoryCard
      mode="numberhighlight_3"
      palette="coral"
      headline={<>Behind <strong>every commit</strong> is a project.</>}
      supportingText="Can you guess your top repositories?"
    />
  )
}
