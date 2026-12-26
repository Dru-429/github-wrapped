export const ease = {
  reveal: [0.22, 1, 0.36, 1],
  flow: [0.45, 0, 0.55, 1],
  count: [0.45, 0, 0.55, 1],
  settle: [0.16, 1, 0.3, 1],
  fade: [0.33, 0, 0.67, 1],
} satisfies Record<string, [number, number, number, number]>

export type CardPart = "title" | "label" | "metric" | "unit" | "support" | "row" | "bar" | "cover" | "hero" | "panel" | "portrait" | "name" | "detail"

// Milliseconds from activation. The optional third entry is the item stagger.
type Timing = [start: number, end: number, stagger?: number]
type Motif = "waves" | "ribbons" | "arch" | "corners" | "swirl" | "halo"
type Preset = {
  light: [motif: Motif, emerge: number, cycle: number, secondCycle?: number]
  parts: Partial<Record<CardPart, Timing>>
  count?: Timing
}

export const cardAnimationPresets = {
  sentencehighlight_1: { light: ["arch", 900, 9], parts: { title: [180, 760], support: [620, 1080], row: [620, 1040, 90] } },
  sentencehighlight_2: { light: ["ribbons", 850, 8, 10], parts: { title: [200, 750], support: [600, 1050] } },
  sentencehighlight_3: { light: ["corners", 900, 10], parts: { cover: [100, 800, 90], title: [250, 800], support: [700, 1150] } },
  sentencehighlight_4: { light: ["corners", 800, 11], parts: { title: [150, 700], support: [550, 1000], hero: [450, 1250] } },
  numberhighlight_1: { light: ["waves", 800, 8, 10], parts: { label: [100, 550], metric: [120, 400], unit: [250, 650], support: [1250, 1800] }, count: [120, 1720] },
  numberhighlight_2: { light: ["ribbons", 850, 8, 10], parts: { label: [100, 500], metric: [150, 400], unit: [250, 650], support: [1300, 1800] }, count: [150, 1750] },
  numberhighlight_3: { light: ["ribbons", 850, 9, 11], parts: { title: [180, 750], support: [650, 1100] } },
  numberhighlight_4: { light: ["halo", 1000, 10, 12], parts: { label: [120, 700], metric: [200, 700], row: [650, 1070, 105], bar: [750, 1370, 105], support: [1250, 1800] }, count: [200, 1800] },
  rankedlist_1: { light: ["ribbons", 800, 9], parts: { title: [120, 650], row: [360, 780, 125], support: [360, 780] } },
  rankedlist_2: { light: ["ribbons", 900, 8, 10], parts: { title: [120, 650], row: [330, 750, 130], support: [330, 750] } },
  rankedlist_3: { light: ["swirl", 850, 10], parts: { title: [100, 620], cover: [200, 750, 100], row: [650, 1070, 105] } },
  rankedlist_4: { light: ["ribbons", 850, 9], parts: { title: [120, 650], cover: [180, 780, 110], row: [650, 1100, 125], support: [650, 1100] } },
  rankedlist_5: { light: ["corners", 900, 11], parts: { title: [100, 600], panel: [150, 800], portrait: [350, 900, 90], row: [800, 1200, 100] } },
  featurevisual_1: { light: ["halo", 850, 10], parts: { label: [120, 580], title: [250, 800], hero: [250, 1150], support: [850, 1400] } },
  featurevisual_2: { light: ["halo", 850, 10], parts: { label: [100, 600], panel: [150, 1000], portrait: [650, 1150], name: [900, 1400], detail: [1100, 1520, 90] } },
  featurevisual_3: { light: ["halo", 850, 11], parts: { title: [100, 600], hero: [200, 950], support: [770, 1150], detail: [650, 1050, 100] } },
} satisfies Record<string, Preset>

export type CardMode = keyof typeof cardAnimationPresets

export function getCardAnimationPreset(mode?: string): Preset | undefined {
  return mode && Object.hasOwn(cardAnimationPresets, mode) ? cardAnimationPresets[mode as CardMode] : undefined
}
