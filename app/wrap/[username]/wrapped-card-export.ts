import html2canvas from "html2canvas-pro"
import { fitWrappedText } from "@/lib/fit-text"

export async function downloadWrappedCard(card: HTMLElement, cardNumber: number, fitted = false) {
  await Promise.all([
    card.ownerDocument.fonts.ready,
    ...Array.from(card.querySelectorAll("img"), (image) => image.decode().catch(() => undefined)),
  ])

  const canvas = await html2canvas(card, {
    backgroundColor: null,
    useCORS: true,
    scale: 2,
    onclone: (_, clonedCard) => {
      clonedCard.setAttribute("data-wrapped-export", "")
      // Export at the card's natural size, without the viewer's viewport-fit transform.
      if (fitted) clonedCard.parentElement?.style.setProperty("transform", "none")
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
