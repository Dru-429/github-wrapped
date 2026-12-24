import { sponsorSlots } from "@/lib/sponsorship"
import { SponsorCard } from "./SponsorCard"

export function SponsorsSection() {
  return (
    <aside
      aria-labelledby="sponsors-heading"
      className="boxy flex min-w-0 flex-col border-2 border-ink bg-cream"
    >
      <h2 id="sponsors-heading" className="text-left text-xl font-semibold  border-b-2 border-ink px-6 py-4.5 md:px-10 tracking-wide text-ink xl:text-center">
        Sponsors
      </h2>
      <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-px bg-ink sm:grid-cols-4 xl:grid-cols-1">
        {sponsorSlots.map((slot) => <SponsorCard key={slot.id} slot={slot} />)}
      </div>
    </aside>
  )
}
