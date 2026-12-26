import html2canvas from "html2canvas-pro"
import { settleCardClone } from "@/components/cards/card-animation"
import { fitWrappedText } from "@/lib/fit-text"

export async function downloadWrappedCard(card: HTMLElement, cardNumber: number, fitted = false) {
  const canvas = await html2canvas(card, {
    backgroundColor: null,
    useCORS: true,
    scale: 2,
    ...(fitted && { width: card.offsetWidth, height: card.offsetHeight }),
    onclone: async (clonedDocument, clonedCard) => {
      clonedCard.setAttribute("data-wrapped-export", "")
      settleCardClone(clonedCard)
      const layer = clonedCard.parentElement
      if (layer?.hasAttribute("data-carousel-layer")) {
        layer.style.transform = "none"
        layer.style.opacity = "1"
        layer.style.visibility = "visible"
        if (fitted) {
          layer.style.inset = "0 auto auto 0"
          layer.parentElement?.style.setProperty("overflow", "visible")
        }
      }
      await Promise.all([
        clonedDocument.fonts.ready,
        ...Array.from(clonedCard.querySelectorAll("img"), (image) => image.decode().catch(() => undefined)),
      ])
      fitWrappedText(clonedCard)
    },
  })
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((image) => {
      if (image) resolve(image)
      else reject(new Error("Could not create the card image"))
    }, "image/png")
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `github-wrapped-card-${cardNumber}.png`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
