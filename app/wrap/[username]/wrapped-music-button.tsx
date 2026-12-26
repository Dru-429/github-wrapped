import { Volume2, VolumeX } from "lucide-react"

export function WrappedMusicButton({ playing, onToggle, className, showLabel = false }: {
  playing: boolean
  onToggle: () => void
  className: string
  showLabel?: boolean
}) {
  const label = playing ? "Mute music" : "Play music"
  const Icon = playing ? Volume2 : VolumeX

  return (
    <button type="button" className={className} onClick={onToggle} aria-label={label} title={label}>
      <Icon size={20} aria-hidden="true" />
      {showLabel && <span>{label}</span>}
    </button>
  )
}
