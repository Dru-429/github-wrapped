export function fitText(container: HTMLElement) {
  const value = container.firstElementChild as HTMLElement | null
  if (!value) return

  const available = container.getBoundingClientRect().width
  const view = container.ownerDocument.defaultView
  if (available <= 0.5 || !view) return

  value.style.removeProperty("font-size")
  const rendered = value.getBoundingClientRect().width
  if (rendered <= available) return

  const baseSize = Number.parseFloat(view.getComputedStyle(container).fontSize)
  value.style.fontSize = `${Math.floor(baseSize * (available - 0.5) / rendered * 100) / 100}px`
}

export function fitWrappedText(card: HTMLElement) {
  card.querySelectorAll<HTMLElement>("[data-fit-text]").forEach(fitText)
}
