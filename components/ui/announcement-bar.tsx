"use client"

import { animate, motion, useMotionValue } from "framer-motion"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

const pixelsPerSecond = 48

export function AnnouncementBar({ announcements }: { announcements: readonly string[] }) {
  const viewport = useRef<HTMLDivElement>(null)
  const firstGroup = useRef<HTMLUListElement>(null)
  const playback = useRef<ReturnType<typeof animate> | null>(null)
  const [groupWidth, setGroupWidth] = useState(0)
  const [copies, setCopies] = useState(2)
  const x = useMotionValue(0)

  useLayoutEffect(() => {
    const bar = viewport.current
    const group = firstGroup.current
    if (!bar || !group) return

    const measure = () => {
      const width = group.getBoundingClientRect().width
      if (width <= 0) return
      setGroupWidth(width)
      setCopies(Math.ceil(bar.clientWidth / width) + 1)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    observer.observe(group)
    return () => observer.disconnect()
  }, [announcements.length])

  useEffect(() => {
    const bar = viewport.current
    if (!bar || !groupWidth) return
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")

    const syncPlayback = () => {
      playback.current?.stop()
      playback.current = null
      x.set(0)
      if (preference.matches) return

      const animation = animate(x, [0, -groupWidth], {
        duration: groupWidth / pixelsPerSecond,
        ease: "linear",
        repeat: Infinity,
      })
      playback.current = animation
      if (bar.matches(":hover") && window.matchMedia("(hover: hover)").matches) animation.pause()
    }

    syncPlayback()
    preference.addEventListener("change", syncPlayback)
    return () => {
      preference.removeEventListener("change", syncPlayback)
      playback.current?.stop()
      playback.current = null
    }
  }, [groupWidth, x])

  if (!announcements.length) return null

  return (
    <div
      ref={viewport}
      role="region"
      aria-label="Announcements"
      className="w-full overflow-hidden bg-nuit py-2 text-xs font-bold uppercase tracking-wider text-white"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") playback.current?.pause()
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") playback.current?.play()
      }}
    >
      <motion.div style={{ x }} className="flex w-max motion-reduce:w-full motion-reduce:transform-none!">
        {Array.from({ length: copies }, (_, index) => (
          <ul
            key={index}
            ref={index === 0 ? firstGroup : undefined}
            role="list"
            aria-hidden={index > 0 || undefined}
            className={`flex shrink-0 items-center ${index > 0
              ? "motion-reduce:hidden"
              : "motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-1 motion-reduce:px-3"}`}
          >
            {announcements.map((announcement) => (
              <li key={announcement} className="group flex items-center whitespace-nowrap motion-reduce:max-w-full motion-reduce:whitespace-normal">
                {announcement}
                <span aria-hidden="true" className="mx-4 text-[0.65rem] motion-reduce:group-last:hidden">✳</span>
              </li>
            ))}
          </ul>
        ))}
      </motion.div>
    </div>
  )
}
