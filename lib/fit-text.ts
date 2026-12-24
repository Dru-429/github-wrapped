function measureText(container: HTMLElement) {
  const value = container.firstElementChild as HTMLElement | null
  if (!value) return

  const available = container.offsetWidth
  const view = container.ownerDocument.defaultView
  const displayedWidth = container.getBoundingClientRect().width
  if (available <= 0.5 || displayedWidth <= 0 || !view) return

  value.style.removeProperty("font-size")
  const rendered = value.getBoundingClientRect().width
  if (rendered <= displayedWidth) return

  const baseSize = Number.parseFloat(view.getComputedStyle(container).fontSize)
  const scale = displayedWidth / available
  return Math.floor(baseSize * (displayedWidth - 0.5 * scale) / rendered * 100) / 100
}

function fitTarget(target: HTMLElement) {
  const targets = target.hasAttribute("data-fit-text-group")
    ? target.querySelectorAll<HTMLElement>("[data-fit-text]")
    : [target]
  let sharedSize = Infinity
  for (const target of targets) {
    sharedSize = Math.min(sharedSize, measureText(target) ?? Infinity)
  }
  if (!Number.isFinite(sharedSize)) return

  for (const target of targets) {
    const value = target.firstElementChild as HTMLElement | null
    if (value) value.style.fontSize = `${sharedSize}px`
  }
}

export function fitText(container: HTMLElement) {
  fitTarget(container.closest<HTMLElement>("[data-fit-text-group]") ?? container)
}

export function fitWrappedText(card: HTMLElement) {
  const targets = new Set<HTMLElement>()
  card.querySelectorAll<HTMLElement>("[data-fit-text]").forEach((container) => {
    targets.add(container.closest<HTMLElement>("[data-fit-text-group]") ?? container)
  })
  targets.forEach(fitTarget)
}
