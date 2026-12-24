import { SponsorCard, type SponsorSlot } from "./SponsorCard"

const slots: readonly SponsorSlot[] = [
  { id: 1, tier: "Featured", price: 50, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
  { id: 2, tier: "Premium", price: 30, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
  { id: 3, tier: "Standard", price: 15, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
  { id: 4, tier: "Standard", price: 10, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
]

export function SponsorsSection() {
  return (
    <aside
      aria-labelledby="sponsors-heading"
      className="boxy flex min-w-0 flex-col border-2 border-ink bg-cream"
    >
      <h2 id="sponsors-heading" className="text-left text-xl font-semibold  border-b-2 border-ink px-6 py-4.5 md:px-10 tracking-wide text-ink">
        Sponsors
      </h2>
      <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-px bg-ink sm:grid-cols-4 xl:grid-cols-1">
        {slots.map((slot) => <SponsorCard key={slot.id} slot={slot} />)}
      </div>
    </aside>
  )
}
