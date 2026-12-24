'use client'

import { motion } from 'framer-motion'
import { ChevronLeft, Github } from 'lucide-react'
import Link from 'next/link'

/* Navbar                                                             */
const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Readme', href: '/readme' },
  { label: 'Wrapper', href: '/wrap' },
]

export default function Navbar({ showBack = false }: { showBack?: boolean }) {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className='boxy flex items-center justify-between px-4 py-3 md:px-6 md:py-4'
    >
      <div className="flex items-center gap-3">
        {showBack && (
          <Link href="/" aria-label="Back to homepage" className="inline-flex size-10 shrink-0 items-center justify-center border-2 border-black bg-cream text-ink shadow-[2px_2px_0_0_black] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit motion-reduce:transition-none">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </Link>
        )}
        <Link href='/' className='flex items-center gap-2'>
          <span className='grid h-8 w-8 place-items-center border-2 border-ink bg-[var(--lime)] font-display text-lg font-black'>
            G
          </span>
          <span className='font-display text-xl font-bold tracking-tight'>
            Github Wrapped
          </span>
        </Link>
      </div>

      <div className='hidden items-center gap-8 md:flex'>
        {navLinks.map(l => (
          <Link
            key={l.label}
            href={l.href}
            className='relative text-sm font-medium text-foreground/80 transition-colors hover:text-foreground after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-foreground after:transition-all hover:after:w-full'
          >
            {l.label}
          </Link>
        ))}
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
