import type { Metadata } from "next"
import { ArrowUpRight, MessageCircle } from "lucide-react"
import Navbar from "@/components/landing_ui/Navbar"
import { sponsorSlots } from "@/lib/sponsorship"

export const metadata: Metadata = {
  title: "Sponsor GitHub Wrapped",
  description: "See the four GitHub Wrapped sponsorship spots and get in touch to book one.",
}

export default function BuyPage() {
  return (
    <main className="bg-grid min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <Navbar showBack />

        <section className="boxy mt-6 text-ink md:mt-14" aria-labelledby="sponsorship-title">
          <header className="border-b-2 border-ink p-5 md:p-10">
            <h1 id="sponsorship-title" className="font-display text-4xl font-black tracking-tight sm:text-5xl">
              Sponsor Github Wrapped
            </h1>
            <p className="mt-3 text-sm sm:text-base">Pick a spot and message @10xdhruv on X to book it.</p>
          </header>

          <ul className="grid grid-cols-2 max-sm:[&>li:nth-child(even)]:border-s max-sm:[&>li:nth-child(n+3)]:border-t sm:grid-cols-4 sm:[&>li:not(:first-child)]:border-s">
            {sponsorSlots.map(({ id, tier, price }) => (
              <li key={id} className="flex min-w-0 flex-col gap-3 border-ink bg-cream p-4 sm:p-6 md:p-8">
                <span className="text-xs font-bold uppercase tracking-wide">Spot {String(id).padStart(2, "0")}</span>
                <h2 className="text-sm font-semibold sm:text-base">{tier}</h2>
                <p className="font-display text-3xl font-black tabular-nums sm:text-4xl">${price}/30 days</p>
              </li>
            ))}
          </ul>

          <div className="border-t-2 border-ink p-5 md:p-10">
            <a
              href="https://x.com/10xdhruv"
              target="_blank"
              rel="noopener noreferrer"
              className="boxy-sm inline-flex w-full items-center justify-center gap-2 bg-lime px-5 py-3 text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit sm:w-auto motion-reduce:transition-none"
            >
              <MessageCircle size={18} aria-hidden="true" />
              DM on Twitter (X)
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </main>
  )
}
