"use client"

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react"
import type { MouseEvent, PointerEvent, ReactNode, RefObject } from "react"
import { ChevronLeft, ChevronRight, ChevronUp, Download, Share2, X } from "lucide-react"
import { downloadWrappedCard } from "./wrapped-card-export"
import styles from "./wrapped-card-viewer.module.css"

type Direction = "left" | "right" | "up" | "down"
const cardDurationMs = 7000

function useSwipe(onSwipe: (direction: Direction) => void, onTap?: (event: PointerEvent<HTMLElement>) => void) {
  const start = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0) return
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
      suppressClick.current = false
      // Keep the original hit target so taps still click the intended button.
      if (event.target instanceof Element) event.target.setPointerCapture(event.pointerId)
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const gesture = start.current
      if (gesture?.id !== event.pointerId) return
      gesture.moved ||= Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 12
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const gesture = start.current
      if (gesture?.id !== event.pointerId) return
      start.current = null
      const x = event.clientX - gesture.x
      const y = event.clientY - gesture.y
      const isTap = !gesture.moved && Math.hypot(x, y) <= 12
      suppressClick.current = !isTap || !!onTap
      // Mobile browsers can omit the synthetic click for a tap immediately after a swipe.
      if (isTap) {
        onTap?.(event)
        return
      }
      if (Math.abs(x) >= 40 && Math.abs(x) > Math.abs(y) * 1.35) onSwipe(x < 0 ? "left" : "right")
      if (Math.abs(y) >= 40 && Math.abs(y) > Math.abs(x) * 1.35) onSwipe(y < 0 ? "up" : "down")
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      if (start.current?.id === event.pointerId) start.current = null
    },
    onClickCapture(event: MouseEvent<HTMLElement>) {
      if (event.detail === 0 || !suppressClick.current) return
      suppressClick.current = false
      event.stopPropagation()
      event.preventDefault()
    },
  }
}

function useModal(ref: RefObject<HTMLDialogElement | null>) {
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [ref])
}

type CardMenuItem = { id: string; title: string }

type ViewerProps = {
  currentCard: number
  shareCardId: string
  cards: readonly CardMenuItem[]
  onNavigate: (index: number) => void
  onClose: () => void
  children: ReactNode
}

export function WrappedCardViewer({ currentCard, shareCardId, cards, onNavigate, onClose, children }: ViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLSpanElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const [viewed, setViewed] = useState(() => new Set([currentCard]))
  const [menuOpen, setMenuOpen] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [feedback, setFeedback] = useState<{ card: number; message: string; url?: string } | null>(null)
  const totalCards = cards.length

  useModal(dialogRef)
  useLayoutEffect(() => {
    const stage = stageRef.current
    const card = cardRef.current
    if (!stage || !card) return

    const fitCard = () => {
      const gutter = Number.parseFloat(getComputedStyle(stage).getPropertyValue("--story-horizontal-gutter"))
      const scale = Math.max(0, Math.min(
        (stage.clientWidth - gutter) / card.offsetWidth,
        (stage.clientHeight - 16) / card.offsetHeight,
      ))
      stage.style.setProperty("--card-scale", String(scale))
    }
    fitCard()
    const observer = new ResizeObserver(fitCard)
    observer.observe(stage)
    observer.observe(card)
    return () => observer.disconnect()
  }, [currentCard])

  const navigateTo = (next: number) => {
    if (downloading || next === currentCard || next < 0 || next >= totalCards) return
    setViewed((previous) => new Set(previous).add(next))
    setFeedback(null)
    onNavigate(next)
  }
  const navigate = (step: -1 | 1) => navigateTo((currentCard + step + totalCards) % totalCards)
  const advance = useEffectEvent(() => navigate(1))

  useEffect(() => {
    const fill = progressFillRef.current
    if (!fill || menuOpen || downloading || sharing || totalCards < 2) return

    const progress = fill.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: cardDurationMs, fill: "forwards" },
    )
    progress.onfinish = () => advance()
    const syncVisibility = () => {
      if (document.hidden) progress.pause()
      else if (progress.playState === "paused") progress.play()
    }
    syncVisibility()
    document.addEventListener("visibilitychange", syncVisibility)
    return () => {
      progress.onfinish = null
      progress.cancel()
      document.removeEventListener("visibilitychange", syncVisibility)
    }
  }, [currentCard, menuOpen, downloading, sharing, totalCards])

  const cardGestures = useSwipe((direction) => {
    if (direction === "left") navigate(1)
    if (direction === "right") navigate(-1)
  }, (event) => {
    const stage = event.currentTarget.getBoundingClientRect()
    navigate(event.clientX < stage.left + stage.width / 2 ? -1 : 1)
  })
  const menuGestures = useSwipe((direction) => {
    if (direction === "up") setMenuOpen(true)
  }, () => setMenuOpen(true))

  const download = async () => {
    if (!cardRef.current) return
    setFeedback(null)
    setDownloading(true)
    try {
      await downloadWrappedCard(cardRef.current, currentCard + 1, true)
    } catch (error) {
      console.error("Download error:", error)
      setFeedback({ card: currentCard, message: "Couldn’t download this card." })
    } finally {
      setDownloading(false)
    }
  }

  const share = async () => {
    const link = new URL(window.location.href)
    link.searchParams.set("card", shareCardId)
    const url = link.href
    setFeedback(null)
    setSharing(true)

    try {
      if (navigator.share) {
        try {
          await navigator.share({ title: `GitHub Wrapped · Card ${currentCard + 1}`, url })
          return
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return
        }
      }
      try {
        await navigator.clipboard.writeText(url)
        setFeedback({ card: currentCard, message: "Card link copied." })
      } catch {
        setFeedback({ card: currentCard, message: "Copy this card’s link", url })
      }
    } finally {
      setSharing(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.viewer}
      aria-label="GitHub Wrapped fullscreen"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (menuOpen || event.target instanceof HTMLInputElement) return
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault()
          navigate(event.key === "ArrowLeft" ? -1 : 1)
        }
      }}
    >
      <header className={styles.header}>
        <div className={styles.progress} aria-hidden="true">
          {cards.map(({ id }, index) => (
            <span
              key={id}
              data-state={index === currentCard ? "current" : viewed.has(index) ? "viewed" : "upcoming"}
            >
              {index === currentCard && <span className={styles.progressFill} ref={progressFillRef} />}
            </span>
          ))}
        </div>
        <p className="sr-only" role="status">Card {currentCard + 1} of {totalCards}</p>
        <div className={styles.toolbar}>
          <button type="button" className={`boxy-sm bg-cream text-ink ${styles.iconButton}`} aria-label="Close fullscreen" onClick={onClose}>
            <X size={22} aria-hidden="true" />
          </button>
          <div className={styles.actions}>
            <button
              type="button"
              className={`boxy-sm bg-lime text-ink ${styles.iconButton}`}
              aria-label={downloading ? "Downloading card" : "Download card"}
              disabled={downloading}
              onClick={download}
            >
              <Download size={20} aria-hidden="true" />
            </button>
            <button type="button" className={`boxy-sm bg-cream text-ink ${styles.iconButton}`} aria-label="Share card" disabled={sharing} onClick={share}>
              <Share2 size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
        {feedback?.card === currentCard && (
          <div className={styles.feedback}>
            <span role="status">{feedback.message}</span>
            {feedback.url && (
              <input aria-label="Card link" readOnly value={feedback.url} onFocus={(event) => event.currentTarget.select()} />
            )}
          </div>
        )}
      </header>

      <div className={styles.stage} ref={stageRef}>
        <div className={styles.cardPosition} key={currentCard}>
          <div className={`${styles.card} ${styles.cardShadow}`} ref={cardRef}>{children}</div>
        </div>
        <div className={styles.tapZones} {...cardGestures}>
          <button
            type="button"
            aria-label="Previous card"
            disabled={totalCards < 2 || downloading}
            onClick={() => navigate(-1)}
          />
          <button
            type="button"
            aria-label="Next card"
            disabled={totalCards < 2 || downloading}
            onClick={() => navigate(1)}
          />
        </div>
        <button
          type="button"
          className={`${styles.navigation} ${styles.previous}`}
          aria-label="Previous card"
          disabled={totalCards < 2 || downloading}
          onClick={() => navigate(-1)}
        >
          <ChevronLeft size={19} strokeWidth={3} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${styles.navigation} ${styles.next}`}
          aria-label="Next card"
          disabled={totalCards < 2 || downloading}
          onClick={() => navigate(1)}
        >
          <ChevronRight size={19} strokeWidth={3} aria-hidden="true" />
        </button>
      </div>

      <p className={styles.cardCount} aria-hidden="true">{currentCard + 1} / {totalCards}</p>

      <button
        type="button"
        ref={menuTriggerRef}
        className={styles.menuTrigger}
        aria-label="Explore Wrapped"
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(true)}
        {...menuGestures}
      >
        <span className="boxy-sm bg-cream text-ink">Explore Wrapped <ChevronUp size={18} aria-hidden="true" /></span>
      </button>

      {menuOpen && (
        <WrappedMenu
          cards={cards}
          currentCard={currentCard}
          onSelect={navigateTo}
          onClose={() => setMenuOpen(false)}
          triggerRef={menuTriggerRef}
        />
      )}
    </dialog>
  )
}

function WrappedMenu({ cards, currentCard, onSelect, onClose, triggerRef }: {
  cards: readonly CardMenuItem[]
  currentCard: number
  onSelect: (index: number) => void
  onClose: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useModal(dialogRef)
  const close = () => {
    dialogRef.current?.close()
    triggerRef.current?.focus({ preventScroll: true })
    onClose()
  }
  const sheetGestures = useSwipe((direction) => {
    if (direction === "down") close()
  })

  return (
    <dialog
      ref={dialogRef}
      className={styles.menuOverlay}
      aria-labelledby="wrapped-menu-title"
      onClick={(event) => { if (event.target === event.currentTarget) close() }}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        close()
      }}
    >
      <section className={styles.sheet}>
        <div className={styles.sheetDrag} {...sheetGestures}>
          <div className={styles.sheetHandle} aria-hidden="true" />
          <div className={styles.sheetHeader}>
            <h2 className="font-display" id="wrapped-menu-title">Explore Wrapped</h2>
            <button type="button" className={`boxy-sm bg-cream text-ink ${styles.iconButton}`} aria-label="Close menu" onClick={close}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
        <ol className={styles.sheetCards} aria-label="Wrapped cards" role="list">
          {cards.map(({ id, title }, index) => (
            <li key={id}>
              <button type="button" aria-label={`${index + 1}. ${title}`} aria-current={currentCard === index ? "step" : undefined} onClick={() => {
                onSelect(index)
                close()
              }}>
                <span>{index + 1}.</span> {title}
              </button>
            </li>
          ))}
        </ol>
      </section>
    </dialog>
  )
}
