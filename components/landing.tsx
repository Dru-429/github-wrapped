'use client'

import Navbar from './landing_ui/Navbar';
import Hero from './landing_ui/Hero';
import Working from './landing_ui/Working';
import Features from './landing_ui/Features';
import Leaderboard from './landing_ui/Leaderboard';
import Footer from './landing_ui/Footer';
import Gallery from './landing_ui/Gallery';
import Reviews from './landing_ui/Reviews';
import Faq from './landing_ui/Faq';
import { TerminalReadme } from './landing_ui/Ternimal';
import type { ReactNode } from 'react';

export default function LandingPage({ sponsors }: { sponsors: ReactNode }) {

  return (
    <main className='bg-grid min-h-screen bg-background'>
      <div className='mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8'>
        <Navbar />
        <div className="mt-6 grid grid-cols-1 gap-6 md:mt-14 xl:grid-cols-[minmax(0,4fr)_minmax(11rem,1fr)]">
          <Hero />
          {sponsors}
        </div>
        <Leaderboard />
        <Gallery /> 
        <TerminalReadme />
        <Features />  {/* Feature + Gallery + Reviews + Faq */}
        <Reviews />
        {/* <Working /> */}
        <Faq />
        <Footer />
      </div>
    </main>
  )
}
