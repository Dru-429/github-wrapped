import { Plus } from "lucide-react"
import Image from "next/image"

export type SponsorSlot = {
  id: number
  tier: "Featured" | "Premium" | "Standard"
  price: number
  sponsorName: string | null
  sponsorLogo: string | null
  sponsorUrl: string | null
}

export function SponsorCard({ slot }: { slot: SponsorSlot }) {
  const { id, tier, price, sponsorName, sponsorLogo, sponsorUrl } = slot
  const booked = Boolean(sponsorName && sponsorUrl)

  return (
    <a
      href={booked && sponsorUrl ? sponsorUrl : `/buy?slot=${id}`}
      target={booked ? "_blank" : undefined}
      rel={booked ? "noopener noreferrer" : undefined}
      aria-label={booked ? `Visit ${sponsorName} (opens in a new tab)` : `Book ${tier.toLowerCase()} sponsor slot ${id}, $${price}`}
      className="group relative flex min-h-32 min-w-0 flex-col items-center justify-center gap-1 bg-cream px-2 text-center text-ink transition-colors duration-150 hover:bg-lime focus-visible:bg-lime focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-nuit motion-reduce:transition-none"
    >
      {booked ? (
        <>
          {sponsorLogo && (
            <Image src={sponsorLogo} alt="" width={112} height={36} unoptimized className="h-9 max-w-full object-contain" />
          )}
          <span className="max-w-full truncate text-sm font-bold" title={sponsorName ?? undefined}>{sponsorName}</span>
        </>
      ) : (
        <>
          <Plus size={32} strokeWidth={2.5} aria-hidden="true" className="" />
          <span className="font-display text-sm leading-tight font-bold italic sm:text-base">Put your brand here</span>
          <span className="absolute inset-x-2 bottom-2 text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" aria-hidden="true">
            ${price}
          </span>
        </>
      )}
    </a>
  )
}
