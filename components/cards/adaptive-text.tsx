"use client"

import { useLayoutEffect, useRef } from "react"
import { fitText } from "@/lib/fit-text"

export function AdaptiveText({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const container = ref.current
    if (!container) return

    const fonts = container.ownerDocument.fonts
    const fit = () => {
      if (container.isConnected) fitText(container)
    }
    let width = -1
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return
      width = entry.contentRect.width
      fit()
    })
    fit()
    observer.observe(container)
    fonts.addEventListener("loadingdone", fit)

    return () => {
      observer.disconnect()
      fonts.removeEventListener("loadingdone", fit)
    }
  }, [value])

  return (
    <span className={className} ref={ref} data-fit-text>
      <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>{value}</span>
    </span>
  )
}
