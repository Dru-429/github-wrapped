import { animate, animateMini } from "motion/react"
import { useEffect, useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react"
import { gitMoneyCurrency } from "@/lib/git-money"
import { ease, getCardAnimationPreset, type CardPart } from "./card-animation-presets"

const reducedMotionQuery = "(prefers-reduced-motion: reduce)"

function subscribeToMotionPreference(notify: () => void) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}

function subscribeToVisibility(notify: () => void) {
  document.addEventListener("visibilitychange", notify)
  return () => document.removeEventListener("visibilitychange", notify)
}

const isReduced = () => window.matchMedia(reducedMotionQuery).matches
const isDocumentHidden = () => document.hidden
const staticOnServer = () => true
const visibleFraction = 0.35
// Animate individual CSS properties so authored transforms also survive in the capture clone.
const animatedProperties = ["opacity", "translate", "scale", "rotate"]
const particlePositions = [
  [19, 7], [39, 4], [64, 6], [78, 21],
  [5, 45], [78, 45], [9, 79], [74, 88],
]

function resetAnimatedStyles(element: HTMLElement) {
  for (const property of animatedProperties) element.style.removeProperty(property)
}

export function settleCardClone(card: HTMLElement) {
  card.querySelectorAll<HTMLElement>("[data-card-part], [data-card-light], [data-card-sweep], [data-card-drift]").forEach(resetAnimatedStyles)
  card.querySelectorAll("[data-card-effects]").forEach((element) => element.remove())
  card.querySelectorAll("[data-card-count-running]").forEach((element) => element.removeAttribute("data-card-count-running"))
}

export function useWrappedCardAnimation(
  card: RefObject<HTMLDivElement | null>,
  id: string,
  active: boolean,
  entered: Set<string>,
) {
  const [inView, setInView] = useState(false)
  const reduced = useSyncExternalStore(subscribeToMotionPreference, isReduced, staticOnServer)
  const hidden = useSyncExternalStore(subscribeToVisibility, isDocumentHidden, staticOnServer)

  useEffect(() => {
    const node = card.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= visibleFraction)
    }, { threshold: visibleFraction })
    observer.observe(node)
    return () => observer.disconnect()
  }, [card])

  useLayoutEffect(() => {
    if (!active || !inView || hidden) return
    const surface = card.current?.querySelector<HTMLElement>("[data-mode]")
    const preset = getCardAnimationPreset(surface?.dataset.motionMode ?? surface?.dataset.mode)
    if (!surface || !preset) return

    const firstEntry = !entered.has(id)
    entered.add(id)
    if (reduced) return

    const width = surface.clientWidth
    const cleanups: (() => void)[] = []
    const track = (node: HTMLElement, playback: { cancel: () => void }) => {
      cleanups.push(() => {
        playback.cancel()
        resetAnimatedStyles(node)
      })
    }

    const [motif, emerge, cycle, secondCycle = cycle + 1.5] = preset.light
    if (firstEntry) {
      surface.querySelectorAll<HTMLElement>("[data-card-light]").forEach((node) => {
        node.style.opacity = "0.35"
        const bloom = node.hasAttribute("data-card-bloom")
        track(node, animateMini(node, {
          opacity: [0.35, 1],
          ...(bloom && { scale: [0.82, 1.08, 1] }),
        }, { duration: emerge / 1000, ease: ease.reveal, onComplete: () => resetAnimatedStyles(node) }))
      })
      surface.querySelectorAll<HTMLElement>("[data-card-sweep]").forEach((node, index) => {
        const offset = index === 0 ? -1 : 1
        const translate = `${width * offset * 0.12}px ${width * offset * 0.05}px`
        node.style.translate = translate
        track(node, animateMini(node, { translate: [translate, "0px 0px"] }, {
          duration: emerge / 1000, ease: ease.reveal, onComplete: () => resetAnimatedStyles(node),
        }))
      })
    }
    surface.querySelectorAll<HTMLElement>("[data-card-drift]").forEach((node, index) => {
      const opposite = node.dataset.cardDrift === "bottom"
      const direction = opposite ? -1 : 1
      const vertical = motif === "waves"
      const x = (vertical ? 0.014 : motif === "ribbons" ? 0.055 : 0.035) * width * direction
      const y = (vertical ? 0.055 : 0.025) * width * direction
      const angle = motif === "ribbons" || motif === "swirl" ? 4 * direction : 0
      track(node, animateMini(node, {
        translate: ["0px 0px", `${x}px ${y}px`, "0px 0px", `${-x}px ${-y}px`, "0px 0px"],
        scale: [1, 1.07, 1, 1.045, 1],
        rotate: ["0deg", `${angle}deg`, "0deg", `${-angle}deg`, "0deg"],
        opacity: [1, 0.87, 1, 0.91, 1],
      }, {
        delay: (firstEntry ? emerge / 1000 : 0) + index * 0.8,
        duration: opposite ? secondCycle : cycle,
        ease: ease.flow,
        repeat: Infinity,
      }))
    })

    if (firstEntry) {
      const indices = new Map<CardPart, number>()
      const parts = Array.from(surface.querySelectorAll<HTMLElement>("[data-card-part]"))
      if (surface.hasAttribute("data-card-part")) parts.unshift(surface)
      for (const node of parts) {
        const role = node.dataset.cardPart as CardPart
        const timing = preset.parts[role]
        if (!timing) continue
        const index = indices.get(role) ?? 0
        indices.set(role, index + 1)
        const [start, end, stagger = 0] = timing
        const transition = {
          delay: (start + index * stagger) / 1000,
          duration: (end - start) / 1000,
          onComplete: () => resetAnimatedStyles(node),
        }
        if (role === "bar") {
          node.style.scale = "0 1"
          track(node, animateMini(node, { scale: ["0 1", "1 1"] }, { ...transition, ease: ease.reveal }))
          continue
        }
        const isArt = role === "hero" || role === "cover" || role === "portrait" || role === "panel"
        const distance = role === "panel" ? 0.08 : isArt ? 0.05 : role === "support" ? 0.02 : 0.035
        const scale = role === "panel" ? (surface.dataset.mode === "featurevisual_2" ? 0.9 : 0.96)
          : role === "cover" ? 0.9 : role === "hero" ? 0.92 : role === "portrait" ? 0.95 : 1
        const translate = `0px ${width * distance}px`
        node.style.opacity = "0"
        node.style.translate = translate
        if (isArt) node.style.scale = String(scale)
        track(node, animateMini(node, {
          opacity: [0, 1],
          translate: [translate, "0px 0px"],
          ...(isArt && { scale: [scale, 1] }),
        }, {
          ...transition,
          ease: isArt ? ease.settle : role === "support" ? ease.fade : ease.reveal,
        }))
      }

      if (preset.count) {
        const [start, end] = preset.count
        surface.querySelectorAll<HTMLElement>("[data-card-count]").forEach((node) => {
          const value = Number(node.dataset.cardCount)
          const visual = node.querySelector<HTMLElement>("[data-card-digits]")
          const final = node.querySelector("[data-card-final]")?.textContent
          if (!visual || !final || !Number.isFinite(value) || value <= 0) return
          const currency = node.hasAttribute("data-card-currency")
          const format = currency ? gitMoneyCurrency : new Intl.NumberFormat()
          const settle = () => {
            visual.textContent = final
            node.removeAttribute("data-card-count-running")
          }
          visual.textContent = format.format(0)
          node.setAttribute("data-card-count-running", "")
          const playback = animate(0, value, {
            delay: start / 1000,
            duration: (end - start) / 1000,
            ease: ease.count,
            onUpdate: (count) => {
              const digits = format.format(currency || Number.isInteger(value) ? Math.floor(count) : count)
              if (visual.textContent !== digits) visual.textContent = digits
            },
            onComplete: settle,
          })
          cleanups.push(() => {
            playback.stop()
            settle()
          })
        })
      }
    }

    const effects = surface.querySelector<HTMLElement>("[data-card-effects]")
    if (effects) {
      particlePositions.forEach(([x, y], index) => {
        const floating = index < 2
        if (!floating && !firstEntry) return
        const holder = document.createElement("span")
        holder.style.left = `${x}%`
        holder.style.top = `${y}%`
        holder.dataset.cardSparkle = floating ? "floating" : "burst"
        const glint = document.createElement("span")
        holder.append(glint)
        effects.append(holder)
        const entrance = animateMini(holder, {
          opacity: floating ? [0, 0.7] : [0, 0.9, 0],
          scale: floating ? [0.75, 1] : [0.5, 1, 0.8],
          ...(!floating && { translate: ["0px 0px", `${(x < 50 ? -1 : 1) * width * 0.04}px ${-width * 0.05}px`] }),
        }, {
          delay: firstEntry ? (floating ? 1.05 + index * 0.1 : 0.72 + (index - 2) * 0.065) : 0,
          duration: floating ? 0.55 : 0.74,
          ease: ease.reveal,
          onComplete: () => { if (!floating) holder.remove() },
        })
        cleanups.push(() => { entrance.cancel(); holder.remove() })
        if (floating) {
          const drift = animateMini(glint, {
            translate: ["0px 0px", `${(index === 0 ? 1 : -1) * width * 0.016}px ${width * 0.022}px`, "0px 0px"],
            rotate: ["0deg", "5deg", "0deg"],
          }, { delay: firstEntry ? 1.6 + index * 0.1 : 0, duration: 5 + index * 1.3, ease: ease.flow, repeat: Infinity })
          cleanups.push(() => drift.cancel())
        }
      })
    }

    return () => cleanups.forEach((cleanup) => cleanup())
  }, [active, card, entered, hidden, id, inView, reduced])
}
