"use client"

import { useState, useEffect, useRef, type MouseEvent } from "react"
import { Github, Download, ChevronLeft, ChevronRight, Twitter, Linkedin, Copy, Check, Maximize, Play } from "lucide-react"
import { getRandomProfileCardPalette, ProfileCard, type ProfileCardPalette } from "@/components/cards/profile-card"
import profileStyles from "@/components/cards/profile-card.module.css"
import { TopReposCard } from "@/components/cards/top-repos-card"
import { TopLanguagesCard } from "@/components/cards/top-languages-card"
import { CodeAgeCard } from "@/components/cards/code-age-card"
import { GitMoneyCard } from "@/components/cards/git-money-card"
import { StatsCard } from "@/components/cards/stats-card"
import { ActivityCard } from "@/components/cards/activity-card"
import { TimelineCard } from "@/components/cards/timeline-card"
import { ThanksCard } from "@/components/cards/thanks-card"
import { useRouter } from "next/navigation"
import { WRAPPED_YEAR } from "@/lib/constants"
import { calculateCodeAge } from "@/lib/code-age"
import type { GitHubData } from "@/lib/types"
import { LOCCard } from "@/components/cards/loc"
import { CommitRaceCard } from "@/components/cards/commit-race-card"
import { PlainTxt } from "@/components/cards/Plain-txt"
import { PlainTxt2 } from "@/components/cards/Plain-txt2"
import { StoryCard } from "@/components/cards/story-card"
import ResultCard, { type SummaryCardVariant } from "@/components/cards/Result"
import { motion } from 'motion/react'
import Image from "next/image"
import Footer from "@/components/landing_ui/Footer";
import Leaderboard from "@/components/landing_ui/Leaderboard"
import { CardLayer, WrappedCardViewer } from "./wrapped-card-viewer"
import { useCardAutoplay, useCardMotion } from "./wrapped-card-motion"
import { downloadWrappedCard } from "./wrapped-card-export"
import { WrappedMusicButton } from "./wrapped-music-button"
import styles from "./wrapped-card-viewer.module.css"

function getCards(data: GitHubData, profilePalette: ProfileCardPalette, summaryVariant: SummaryCardVariant) {
  const codeAge = calculateCodeAge(data.stats.languageUsage)

  return [
    { id: "1", title: "Profile", frameClassName: profileStyles.silhouette, content: <ProfileCard data={data} palette={profilePalette} /> },
    { id: "9", title: "Opening Statement", content: <PlainTxt2 /> },
    { id: "4", title: "Total Commits", content: <CommitRaceCard data={data} /> },
    { id: "2", title: "Lines of Code", content: <LOCCard data={data} /> },
    { id: "7", title: "Top Contributions", content: <StatsCard data={data} /> },
    {
      id: "coding-habits-intro",
      title: "Coding Habits Intro",
      content: <StoryCard mode="sentencehighlight_2" palette="lime" background="habits" headline="Every developer has a rhythm." supportingText="Let's find out what yours looks like." />,
    },
    { id: "10", title: "Peak Month", content: <TimelineCard data={data} /> },
    { id: "8", title: "Weekday vs. Weekend", content: <ActivityCard data={data} /> },
    { id: "5", title: "Repository Intro", content: <PlainTxt /> },
    { id: "6", title: "Top Repositories", content: <TopReposCard data={data} /> },
    {
      id: "languages-intro",
      title: "Languages Intro",
      content: <StoryCard mode="sentencehighlight_2" palette="coral" headline="You have a way with words." supportingText="Well, programming languages." />,
    },
    { id: "3", title: "Top Languages", content: <TopLanguagesCard data={data} /> },
    ...(codeAge ? [
      {
        id: "code-age-intro",
        title: "Code Age Intro",
        content: <StoryCard mode="sentencehighlight_2" palette="lavender" background="age" headline="Your code has an age too." supportingText="How old is your tech stack, really?" />,
      },
      { id: "age", title: "Code Age", content: <CodeAgeCard result={codeAge} createdAt={data.user.createdAt} /> },
    ] : []),
    ...(data.gitMoney != null ? [
      {
        id: "git-money-intro",
        title: "Git Money Intro",
        content: <StoryCard mode="sentencehighlight_1" palette="lime" headline="If Github had a payday, it would be..."  supportingText="We did the math. It will be" />,
      },
      { id: "git-money", title: "Git Money", content: <GitMoneyCard worth={data.gitMoney} /> },
    ] : []),
    { id: "11", title: "Wrapped Summary", content: <ResultCard data={data} codeAge={codeAge?.age} variant={summaryVariant} /> },
    { id: "12", title: "Happy 2027", content: <ThanksCard /> },
  ]
}

export function WrapPageClient({ username, initialCard, summaryVariant }: {
  username: string
  initialCard: string
  summaryVariant: SummaryCardVariant
}) {
  const [selectedCardId, setSelectedCardId] = useState(initialCard)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [wrapped, setWrapped] = useState<{ data: GitHubData; profilePalette: ProfileCardPalette; entered: Set<string> } | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const musicRef = useRef<HTMLAudioElement>(null)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [musicError, setMusicError] = useState(false)
  const cards = wrapped ? getCards(wrapped.data, wrapped.profilePalette, summaryVariant) : []
  const totalCards = cards.length
  const currentCard = Math.max(0, cards.findIndex(({ id }) => id === selectedCardId))
  const activeCard = cards[currentCard]

  const setCurrentCard = (index: number) => {
    const nextCard = cards[index]
    if (nextCard) setSelectedCardId(nextCard.id)
  }

  const cardRef = useRef<HTMLDivElement | null>(null)
  const [isDownloading, setIsDownloading] = useState(false)
  const preview = useCardMotion(currentCard, totalCards, setCurrentCard, isDownloading)
  useCardAutoplay(currentCard, totalCards > 1 && !isViewerOpen && !isDownloading && !isLoading && !error, preview, { desktopOnly: true })

  const openViewer = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true })
    setIsViewerOpen(true)
  }

  useEffect(() => {
    const music = musicRef.current
    return () => music?.pause()
  }, [])

  const toggleMusic = () => {
    const music = musicRef.current
    if (!music) return
    if (!music.paused) {
      music.pause()
      return
    }

    setMusicError(false)
    if (music.error) music.load()
    void music.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return
      setMusicPlaying(false)
      setMusicError(true)
    })
  }

  const handleDownload = async () => {
    if (!cardRef.current) return
    setIsDownloading(true)
    try {
      await downloadWrappedCard(cardRef.current, currentCard + 1)
    } catch (err) {
      console.error("Download error:", err)
    } finally {
      setIsDownloading(false)
    }
  }

  useEffect(() => {
    fetchGitHubData()
  }, [username])

  const fetchGitHubData = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch("/api/github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch GitHub data")
      }

      const data = await response.json()
      setWrapped({ data, profilePalette: getRandomProfileCardPalette(), entered: new Set() })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrevCard = () => {
    preview.step(-1)
  }

  const handleNextCard = () => {
    preview.step(1)
  }

  const handleShare = (platform: "twitter" | "linkedin" | "copy") => {
    const link = new URL(window.location.href)
    if (activeCard) link.searchParams.set("card", activeCard.id)
    const url = link.href
    const text = `Check out my GitHub Wrap ${WRAPPED_YEAR}! 🎉`

    switch (platform) {
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
          "_blank",
        )
        break
      case "linkedin":
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "_blank")
        break
      case "copy":
        navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
        break
    }
  }

  return (
    <div className={`bg-grid min-h-screen bg-background pb-20 [&_button:not(:disabled)]:cursor-pointer ${styles.page}`}>
      <audio
        ref={musicRef}
        src="/assets/wrapped-music.m4a"
        preload="none"
        loop
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
        onError={() => {
          setMusicPlaying(false)
          setMusicError(true)
        }}
      />
      {/* Navbar */}
      <Navbar />

      <main className='container mx-auto md:px-4 py-8 md:py-12 relative max-w-7xl'>
        {isLoading && (
          <div className='flex flex-col items-center justify-center min-h-[60vh] space-y-6'>
            <Image
              src="/assets/github_logo_loader.gif"
              alt="Loading GitHub Wrapped"
              width={176}
              height={176}
              className='object-cover'
              priority
            />
            {/* <p className='font-display text-3xl font-black text-ink animate-pulse'>LET ME COOOK ...</p> */}
          </div>
        )}

        {error && (
          <div className='flex flex-col items-center justify-center min-h-[60vh] space-y-6 max-w-md mx-auto text-center'>
            <h2 className='font-display text-4xl font-black text-ink'>Error 404</h2>
            <p className='text-ink/80 text-lg font-medium'>{error}</p>
            <button
              onClick={fetchGitHubData}
              className='boxy-sm bg-[var(--lime)] px-8 py-4 font-display text-xl font-black uppercase tracking-widest text-ink transition-transform hover:-translate-y-1 shadow-[4px_4px_0_0_rgba(0,0,0,1)] border-2 border-black'
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading && !error && wrapped && (
          <div className=' w-full mx-auto '>
            <div className="boxy bg-cream p-6 md:p-10 w-full mx-auto my-4 md:my-8 flex flex-col lg:flex-row gap-10 items-stretch">
              {/* Left side: Controls (35%) */}
              <div className='w-full lg:w-[40%] flex flex-col justify-between gap-8 h-full'>
                <span className='boxy-sm bg-[var(--nuit)] px-5 py-2 font-display text-4xl font-black italic text-[var(--cream)] md:text-6xl'>
                  Wrapped..
                </span>

                <div className='flex flex-col gap-6 w-full'>
                  {/* Pagination Controls */}
                  <div className='boxy bg-[var(--cream)] p-5 hidden md:flex flex-col gap-5 border-2 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]'>
                    <div className='flex items-center justify-between'>
                      <button
                        onClick={handlePrevCard}
                        disabled={totalCards < 2 || isDownloading}
                        className='boxy-sm bg-white p-3 transition-transform hover:-translate-x-1 border-2 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]'
                        aria-label='Previous card'
                      >
                        <ChevronLeft className='h-6 w-6 text-ink' />
                      </button>
                      <div className='flex flex-col items-center'>
                        <span className='font-display text-2xl font-black text-ink'>
                          {currentCard + 1} / {totalCards}
                        </span>
                      </div>
                      <button
                        onClick={handleNextCard}
                        disabled={totalCards < 2 || isDownloading}
                        className='boxy-sm bg-white p-3 transition-transform hover:translate-x-1 border-2 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]'
                        aria-label='Next card'
                      >
                        <ChevronRight className='h-6 w-6 text-ink' />
                      </button>
                    </div>

                    {/* Navigation Dots */}
                    <div className='flex items-center justify-center gap-2 flex-wrap'>
                      {cards.map(({ id, title }, index) => (
                        <button
                          key={id}
                          onClick={() => preview.select(index)}
                          className={`h-3 transition-all border-2 border-ink shadow-[2px_2px_0_0_rgba(0,0,0,1)] ${index === currentCard
                            ? 'bg-[var(--lime)] w-8'
                            : 'bg-white w-3 hover:bg-[var(--lime)]'
                            }`}
                          aria-label={`Go to card ${index + 1}, ${title}`}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openViewer}
                    className="boxy-sm flex w-full items-center justify-center gap-2 border-2 border-black bg-lime px-5 py-3 text-lg font-black uppercase tracking-wider text-ink shadow-[4px_4px_0_0_rgba(0,0,0,1)] active:translate-y-0.5 md:hidden"
                    aria-label="Play Wrapped fullscreen"
                  >
                    <Play size={20} aria-hidden="true" />
                    Play
                  </button>

                  <WrappedMusicButton
                    playing={musicPlaying}
                    onToggle={toggleMusic}
                    className={`boxy-sm flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-ink hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${musicPlaying ? "bg-lime" : "bg-cream"}`}
                    showLabel
                  />
                  {musicError && <p role="status" className="text-sm text-ink">Music could not play.</p>}

                  {/* Action Buttons */}
                  <div className='flex flex-row md:flex-col gap-3 md:gap-4 w-full'>
                    <button
                      onClick={handleDownload}
                      disabled={isDownloading}
                      className='flex-1 boxy-sm group flex items-center justify-center gap-3 bg-[var(--lime)] px-0 md:px-5 py-3 md:py-4 font-black uppercase tracking-wider text-ink transition-transform hover:-translate-y-1 disabled:opacity-60 disabled:hover:translate-y-0 md:w-full text-lg border-2 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] md:shadow-[6px_6px_0_0_rgba(0,0,0,1)]'
                    >
                      <Download className='h-6 w-6' />
                      <span className="hidden md:inline">{isDownloading ? 'Downloading...' : 'Download Card'}</span>
                    </button>

                    <div className='flex flex-row md:grid md:grid-cols-2 gap-3 md:gap-4 flex-[2] md:flex-none'>
                      <button
                        onClick={() => handleShare('twitter')}
                        className='flex-1 boxy-sm group flex items-center justify-center gap-2 bg-[var(--nuit)] px-0 md:px-4 py-3 font-bold uppercase tracking-wider text-white transition-transform hover:-translate-y-1 border-2 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]'
                      >
                        <Twitter className='h-5 w-5 md:h-4 md:w-4' />
                        <span className="hidden md:inline">Share</span>
                      </button>

                      <button
                        onClick={() => handleShare('linkedin')}
                        className='flex-1 boxy-sm group flex items-center justify-center gap-2 bg-blue-600 px-0 md:px-4 py-3 font-bold uppercase tracking-wider text-white transition-transform hover:-translate-y-1 border-2 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]'
                      >
                        <Linkedin className='h-5 w-5 md:h-4 md:w-4' />
                        <span className="hidden md:inline">Share</span>
                      </button>
                    </div>

                    <button
                      onClick={() => handleShare('copy')}
                      className='flex-1 boxy-sm group flex items-center justify-center gap-2 bg-white px-0 md:px-5 py-3 font-bold uppercase tracking-wider text-ink transition-transform hover:-translate-y-1 md:w-full border-2 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]'
                    >
                      {copied ? <Check className='h-5 w-5 md:h-4 md:w-4 text-green-600' /> : <Copy className='h-5 w-5 md:h-4 md:w-4' />}
                      <span className="hidden md:inline">{copied ? 'Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right side: Card Display */}
              <div className='w-full lg:w-[65%] flex items-center justify-center bg-zinc-900 p-4 md:p-10 boxy relative overflow-hidden'>
                <div className="absolute inset-0" style={{ backgroundImage: "url('/bg.png')", backgroundSize: 'contain' }}></div>
                <div className="relative z-10 w-full max-w-[416px] overflow-x-hidden px-2 pb-2">
                  <div className="relative">
                    {cards.map(({ id, content }, index) => {
                      const slot = preview.slotFor(index)
                      if (Math.abs(slot - preview.anchor) > 1 && index !== currentCard) return null
                      return (
                        <CardLayer key={id} id={id} entered={wrapped.entered} motionEnabled={!isViewerOpen} position={preview.position} index={slot} activeRef={index === currentCard ? cardRef : undefined} preview>
                          {content}
                        </CardLayer>
                      )
                    })}
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-0 z-[15] bg-zinc-950/30 backdrop-blur-lg md:hidden" aria-hidden="true" />
                <button
                  type="button"
                  onClick={openViewer}
                  className={`boxy-sm bg-cream text-ink ${styles.openViewer}`}
                  aria-label="Open card fullscreen"
                >
                  <Maximize size={19} aria-hidden="true" />
                  Fullscreen
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="px-4 md:px-0">
          <Leaderboard />
        </div>
        {!isLoading && !error && wrapped && <Footer />}
      </main>
      {isViewerOpen && activeCard && (
        <WrappedCardViewer
          currentCard={currentCard}
          shareCardId={activeCard.id}
          cards={cards}
          musicPlaying={musicPlaying}
          musicError={musicError}
          onToggleMusic={toggleMusic}
          onNavigate={setCurrentCard}
          onClose={() => setIsViewerOpen(false)}
        />
      )}
    </div>
  )
}

function Navbar() {
  const router = useRouter()
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className='boxy flex items-center justify-between px-4 md:px-6 md:py-4 mx-auto max-w-7xl mt-5'
    >
      <div className='flex items-center gap-4'>
        <button
          onClick={() => router.back()}
          className='boxy-sm group inline-flex items-center justify-center bg-[var(--cream)] p-2 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 shadow-[2px_2px_0_0_rgba(0,0,0,1)] border-2 border-black'
          aria-label='Go back'
        >
          <ChevronLeft className='h-5 w-5 text-ink' />
        </button>

        <button className='flex items-center gap-2'>
          <span className='grid h-8 w-8 place-items-center border-2 border-ink bg-[var(--lime)] font-display text-lg font-black text-ink shadow-[2px_2px_0_0_rgba(0,0,0,1)]'>
            G
          </span>
          <span className='font-display text-xl font-bold tracking-tight text-ink hidden sm:block'>
            Github Wrapped
          </span>
        </button>
      </div>

      <a
        href='https://github.com/Dru-429/github-wrapped'
        className='boxy-sm group inline-flex items-center gap-2 bg-[var(--nuit)] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[var(--cream)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 md:px-4 md:text-sm'
      >
        <Github className='h-4 w-4' />
        <span>Github</span>
      </a>
    </motion.nav>
  )
}
