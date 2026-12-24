import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion"
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react"
import type { MouseEvent, PointerEvent, RefObject } from "react"

const swipeDistance = 0.23
const flickDistance = 0.035
const flickVelocity = 1.5 // Card widths per second
const axisThreshold = 8
const spring = { type: "spring", stiffness: 320, damping: 34, mass: 0.8 } as const
export const cardDurationMs = 7000
const wrapIndex = (slot: number, count: number) => ((slot % count) + count) % count

export function useCardMotion(current: number, count: number, onNavigate: (index: number) => void, disabled: boolean) {
  const reducedMotion = useReducedMotion()
  const position = useMotionValue(current)
  const [anchor, setAnchor] = useState(current)
  const lastAnchor = useRef(current)
  const target = useRef(current)
  const gesture = useRef<{
    id: number; x: number; y: number; origin: number; width: number
    axis?: "x" | "y"; sampleX: number; sampleTime: number; velocity: number
  } | null>(null)
  const suppressClick = useRef(false)

  useMotionValueEvent(position, "change", (value) => {
    const nextAnchor = Math.round(value)
    if (nextAnchor === lastAnchor.current) return
    lastAnchor.current = nextAnchor
    setAnchor(nextAnchor)
  })

  const settle = (index: number) => {
    position.stop()
    if (reducedMotion) position.jump(index)
    else animate(position, index, spring)
  }

  useEffect(() => () => position.stop(), [position])
  useLayoutEffect(() => {
    if (!count || wrapIndex(target.current, count) === current) return
    target.current = current
    position.jump(current)
  }, [count, current, position])

  const goToSlot = (slot: number) => {
    if (disabled || count < 2) return
    gesture.current = null
    if (slot !== target.current) {
      target.current = slot
      onNavigate(wrapIndex(slot, count))
    }
    settle(slot)
  }
  const step = (direction: -1 | 1) => goToSlot(target.current + direction)
  const slotNear = (index: number, origin: number) => index + Math.round((origin - index) / count) * count
  const select = (index: number) => goToSlot(slotNear(index, target.current))

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.axis && Math.hypot(dx, dy) >= axisThreshold) {
      drag.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y"
      if (drag.axis === "x") {
        position.stop()
        drag.origin = position.get()
      }
    }
    const elapsed = event.timeStamp - drag.sampleTime
    if (elapsed >= 16) {
      drag.velocity = (event.clientX - drag.sampleX) / drag.width / elapsed * 1000
      drag.sampleX = event.clientX
      drag.sampleTime = event.timeStamp
    }
    if (drag.axis !== "x" || reducedMotion) return
    const raw = drag.origin - dx / drag.width
    const lower = target.current - 1
    const upper = target.current + 1
    const edge = Math.max(lower, Math.min(upper, raw))
    const overflow = raw - edge
    position.set(edge + 0.18 * overflow / (0.35 + Math.abs(overflow)))
  }

  return {
    position, anchor, select, step,
    slotFor: (index: number) => index === current && wrapIndex(target.current, count) === current
      ? target.current
      : slotNear(index, anchor),
    isDragging: () => gesture.current !== null,
    gestures: {
      onPointerDown(event: PointerEvent<HTMLDivElement>) {
        if (disabled || count < 2 || !event.isPrimary || event.button !== 0) return
        const surface = event.currentTarget
        const card = surface.parentElement?.querySelector<HTMLElement>("[data-carousel-card]")
        const scale = Number.parseFloat(getComputedStyle(surface).getPropertyValue("--card-scale")) || 1
        const width = card ? card.offsetWidth * scale : surface.clientWidth
        if (!width) return
        suppressClick.current = false
        gesture.current = {
          id: event.pointerId, x: event.clientX, y: event.clientY,
          origin: position.get(), width, sampleX: event.clientX, sampleTime: event.timeStamp, velocity: 0,
        }
        if (event.target instanceof Element) event.target.setPointerCapture(event.pointerId)
      },
      onPointerMove: move,
      onPointerUp(event: PointerEvent<HTMLDivElement>) {
        const drag = gesture.current
        if (!drag || drag.id !== event.pointerId) return
        if (!drag.axis) move(event)
        gesture.current = null
        if (drag.axis !== "x") {
          suppressClick.current = !!drag.axis
          if (!drag.axis && event.target instanceof HTMLElement) {
            const direction = event.target.closest("button")?.dataset.tapDirection
            if (direction === "previous" || direction === "next") {
              suppressClick.current = true
              step(direction === "previous" ? -1 : 1)
            }
          }
          return
        }
        suppressClick.current = true
        const distance = (event.clientX - drag.x) / drag.width
        const velocity = event.timeStamp - drag.sampleTime < 80 ? drag.velocity : 0
        const flick = Math.abs(distance) >= flickDistance && Math.abs(velocity) >= flickVelocity && distance * velocity > 0
        const direction = distance < 0 ? 1 : -1
        if (Math.abs(distance) >= swipeDistance || flick) step(direction)
        else settle(target.current)
      },
      onPointerCancel(event: PointerEvent<HTMLDivElement>) {
        if (gesture.current?.id !== event.pointerId) return
        gesture.current = null
        settle(target.current)
      },
      onClickCapture(event: MouseEvent<HTMLDivElement>) {
        if (!event.detail || !suppressClick.current) return
        event.preventDefault()
        event.stopPropagation()
      },
    },
  }
}

export function useCardAutoplay(
  current: number,
  enabled: boolean,
  carousel: ReturnType<typeof useCardMotion>,
  { desktopOnly = false, progressRef }: { desktopOnly?: boolean; progressRef?: RefObject<HTMLSpanElement | null> } = {},
) {
  const advance = useEffectEvent(() => {
    if (carousel.isDragging()) return false
    carousel.step(1)
    return true
  })

  useEffect(() => {
    if (!enabled) return
    const desktop = window.matchMedia("(width >= 48rem)")
    let timer: number | undefined
    const progress = progressRef?.current?.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: cardDurationMs, fill: "forwards" },
    )
    const tick = () => {
      if (document.hidden || (desktopOnly && !desktop.matches)) return
      if (!advance()) timer = window.setTimeout(tick, 100)
    }
    if (progress) progress.onfinish = tick
    const schedule = () => {
      window.clearTimeout(timer)
      const visible = !document.hidden && (!desktopOnly || desktop.matches)
      if (progress) {
        if (!visible && progress.playState !== "finished") progress.pause()
        if (visible && progress.playState === "paused") progress.play()
        if (visible && progress.playState === "finished") tick()
      } else if (visible) {
        timer = window.setTimeout(tick, cardDurationMs)
      }
    }
    schedule()
    desktop.addEventListener("change", schedule)
    document.addEventListener("visibilitychange", schedule)
    return () => {
      window.clearTimeout(timer)
      if (progress) {
        progress.onfinish = null
        progress.cancel()
      }
      desktop.removeEventListener("change", schedule)
      document.removeEventListener("visibilitychange", schedule)
    }
  }, [current, enabled, desktopOnly, progressRef])
}
