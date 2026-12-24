export type SponsorSlot = {
  id: number
  tier: "Featured" | "Premium" | "Standard"
  price: number
  sponsorName: string | null
  sponsorLogo: string | null
  sponsorUrl: string | null
}

export const sponsorSlots: readonly SponsorSlot[] = [
  { id: 1, tier: "Featured", price: 50, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
  { id: 2, tier: "Premium", price: 30, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
  { id: 3, tier: "Standard", price: 15, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
  { id: 4, tier: "Standard", price: 10, sponsorName: null, sponsorLogo: null, sponsorUrl: null },
]
