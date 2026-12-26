"use client"

import * as Avatar from "@radix-ui/react-avatar"
import { ChevronLeft, ChevronRight, Github } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { WRAPPED_YEAR } from "@/lib/constants"
import { gitMoneyCurrency } from "@/lib/git-money"
import type { LeaderboardPage, LeaderboardPeriod, LeaderboardSort } from "@/lib/leaderboard"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 20
const commitCount = new Intl.NumberFormat("en-US")

const sorts = [
  { value: "commits", label: "Commits" },
  { value: "gitMoney", label: "Git Money" },
] as const

const periods = [
  { value: "24h", label: "Last 24 Hours" },
  { value: "7d", label: "Last 7 Days" },
] as const

type Query = { sort: LeaderboardSort; period: LeaderboardPeriod; page: number }
type Result = { query: Query; data: LeaderboardPage | null }

function SegmentedControl<T extends string>({ label, options, value, onChange }: {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="boxy-sm inline-grid grid-cols-2 divide-x divide-ink bg-cream">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="cursor-pointer whitespace-nowrap px-2 py-2.5 text-xs font-semibold transition-colors hover:bg-mantis/20 focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-nuit aria-pressed:bg-ink aria-pressed:text-cream aria-pressed:focus-visible:outline-cream sm:px-4 sm:text-sm"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default function Leaderboard() {
  const [query, setQuery] = useState<Query>({ sort: "commits", period: "7d", page: 1 })
  const [result, setResult] = useState<Result | null>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const currentResult = result?.query === query ? result : null
  const loading = currentResult === null
  const data = currentResult?.data

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({ sort: query.sort, period: query.period, page: String(query.page), limit: String(PAGE_SIZE) })
    viewport.current?.scrollTo({ top: 0 })

    async function load() {
      try {
        const response = await fetch(`/api/leaderboard?${params}`, { signal: controller.signal })
        if (!response.ok) throw new Error("Could not load the leaderboard")
        const data: LeaderboardPage = await response.json()
        if (!controller.signal.aborted) setResult({ query, data })
      } catch {
        if (!controller.signal.aborted) setResult({ query, data: null })
      }
    }

    void load()
    return () => controller.abort()
  }, [query])

  return (
    <section id="leaderboard" aria-labelledby="leaderboard-title" className="boxy mt-10 scroll-mt-6 text-ink">
      <header className="px-4 pt-7 sm:px-7 sm:pt-8 text-center">
        <h2 id="leaderboard-title" className="relative inline-block font-display text-4xl font-black italic leading-none tracking-tight text-cream sm:text-5xl">
          <span aria-hidden="true" className="absolute inset-0 -rotate-1 bg-ink" />
          <span className="relative block px-3 py-1.5">Leaderboard</span>
        </h2>
        {/* <p className="mt-4 text-sm leading-relaxed text-ink/80">
          Ranked by {WRAPPED_YEAR} stats for developers who generated a Wrapped or README in the selected period.
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink/80">
          <strong className="font-semibold text-ink">Git Money</strong> estimates profile value from commits, public repository stars, followers, and account age.
        </p> */}
      </header>

      <div className="grid gap-4 px-4 py-6 min-[440px]:flex min-[440px]:flex-wrap min-[440px]:justify-between sm:px-7">
        <SegmentedControl label="Rank by" options={sorts} value={query.sort}
          onChange={(sort) => setQuery((previous) => previous.sort === sort ? previous : { ...previous, sort, page: 1 })} />
        <SegmentedControl label="Generation period" options={periods} value={query.period}
          onChange={(period) => setQuery((previous) => previous.period === period ? previous : { ...previous, period, page: 1 })} />

        <table className="boxy-sm w-full table-fixed border-separate border-spacing-0 text-sm mt-5" >
          <thead className="sticky top-0 z-10 bg-ink text-xs font-semibold text-cream sm:text-sm">
            <tr className="[&>th]:py-3">
              <th scope="col" className="w-10 text-center sm:w-20"><span aria-hidden="true">#</span><span className="sr-only">Rank</span></th>
              <th scope="col" className="pl-1 text-left sm:pl-2">Developer</th>
              {sorts.map(({ value, label }) => (
                <th key={value} scope="col" aria-sort={query.sort === value ? "descending" : undefined}
                  className="w-[4rem] whitespace-nowrap pr-2 text-right last:w-[5.5rem] sm:w-24 sm:pr-6 sm:last:w-32 md:w-[19%] md:last:w-[21%]">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data?.entries.map((entry) => {
              const winner = entry.rank === 1
              return (
                <tr key={entry.username} className={cn(
                  "group transition-colors hover:bg-mantis focus-within:bg-mantis motion-reduce:transition-none [&>*]:border-b [&>*]:border-ink last:[&>*]:border-b-0",
                  winner ? "bg-lime [&>*]:py-4 sm:[&>*]:py-5" : "[&>*]:py-2.5 sm:[&>*]:py-3",
                )}>
                  <td className={cn("text-center font-display font-bold leading-none tabular-nums", winner ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl")}>
                    {String(entry.rank).padStart(2, "0")}
                  </td>
                  <th scope="row" className="pl-1 pr-2 text-left font-normal sm:pl-2">
                    <a href={`https://github.com/${encodeURIComponent(entry.username)}`} className="flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:gap-3">
                      <Avatar.Root className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden border border-ink bg-cream", winner ? "size-7 sm:size-12" : "size-6 sm:size-9")}>
                        <Avatar.Image src={entry.avatarUrl} alt="" className="size-full object-cover" />
                        <Avatar.Fallback><Github size={16} aria-hidden="true" /></Avatar.Fallback>
                      </Avatar.Root>
                      <span className="min-w-0">
                        <span className={cn("block font-semibold [overflow-wrap:anywhere]", winner && "font-display text-lg leading-tight sm:text-2xl")}>{entry.name || entry.username}</span>
                        <span className="block text-[11px] text-ink/75 [overflow-wrap:anywhere] group-hover:text-ink group-focus-within:text-ink sm:text-xs">@{entry.username}</span>
                      </span>
                    </a>
                  </th>
                  {sorts.map(({ value }) => (
                    <td key={value} className={cn(
                      "whitespace-nowrap pr-2 text-right tabular-nums sm:pr-6",
                      winner ? "font-display text-base leading-tight sm:text-3xl" : "font-mono text-xs sm:text-sm",
                      query.sort === value ? "font-bold" : "font-medium",
                    )}>
                      {value === "commits" ? commitCount.format(entry.totalCommits) : gitMoneyCurrency.format(entry.gitMoney)}
                    </td>
                  ))}
                </tr>
              )
            })}
            {!data?.entries.length && (
              <tr>
                <td colSpan={4} className="h-52 px-3 text-center text-sm text-ink/70">
                  {loading ? (
                    <div role="status" className="flex justify-center">
                      <Image src="/assets/github_logo_loader.gif" alt="" width={96} height={96} unoptimized className="object-contain motion-reduce:hidden" />
                      <span className="sr-only motion-reduce:not-sr-only">Loading leaderboard</span>
                    </div>
                  ) : data ? (
                    <p role="status">{query.page === 1 ? "No developers in this time period yet." : "No developers on this page."}</p>
                  ) : (
                    <div className="space-y-2">
                      <p role="status">Could not load the leaderboard.</p>
                      <button type="button" onClick={() => setQuery((previous) => ({ ...previous }))} className="cursor-pointer font-semibold text-ink underline underline-offset-4">Try again</button>
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {(query.page > 1 || result?.data?.hasMore) && (
        <nav aria-label="Leaderboard pages" className="flex items-center justify-end gap-3 border-t border-ink px-4 py-3 text-xs font-medium sm:px-7 sm:text-sm">
          <button type="button" aria-label="Previous page" disabled={loading || query.page === 1}
            onClick={() => setQuery((previous) => ({ ...previous, page: previous.page - 1 }))}
            className="grid size-9 cursor-pointer place-items-center border border-ink hover:bg-mantis focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span aria-live="polite" className="tabular-nums">Page {query.page}</span>
          <button type="button" aria-label="Next page" disabled={!data?.hasMore}
            onClick={() => setQuery((previous) => ({ ...previous, page: previous.page + 1 }))}
            className="grid size-9 cursor-pointer place-items-center border border-ink hover:bg-mantis focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </nav>
      )}
    </section>
  )
}
