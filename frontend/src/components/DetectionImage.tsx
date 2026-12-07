import type { Detection } from '../lib/api'

type Props = {
  src: string
  alt: string
  detections: Detection[]
  /** When set, boxes with a different label fade back. */
  activeLabel?: string | null
  className?: string
}

export const percent = (value: number) => `${Math.round(value * 100)}%`

type Place = 'above' | 'below' | 'insideTop' | 'insideBottom'
const POSITION: Record<Place, string> = {
  above: 'bottom-full',
  below: 'top-full',
  insideTop: 'top-0',
  insideBottom: 'bottom-0',
}

// Tag size as a share of the photo, estimated for the narrowest layout (a phone).
const TAG_HEIGHT = 0.07
const tagWidth = (detection: Detection) => (detection.label.length + 4) * 0.021 + 0.04

/** Picks a spot for each tag so that tags do not land on one another. */
function placeTags(detections: Detection[]): Place[] {
  const taken: { x1: number; y1: number; x2: number; y2: number }[] = []
  return detections.map((detection) => {
    const { x1, y1, y2 } = detection.box
    const width = tagWidth(detection)
    const tops: Record<Place, number> = {
      above: y1 - TAG_HEIGHT,
      below: y2,
      insideTop: y1,
      insideBottom: y2 - TAG_HEIGHT,
    }
    const free = (Object.keys(tops) as Place[]).find((place) => {
      const top = tops[place]
      if (top < 0 || top + TAG_HEIGHT > 1) return false
      return !taken.some((r) => x1 < r.x2 && x1 + width > r.x1 && top < r.y2 && top + TAG_HEIGHT > r.y1)
    })
    const place = free ?? (y1 < TAG_HEIGHT ? 'insideTop' : 'above')
    taken.push({ x1, y1: tops[place], x2: x1 + width, y2: tops[place] + TAG_HEIGHT })
    return place
  })
}

/** A photo with the model's boxes drawn over it. Boxes are normalised 0..1. */
export function DetectionImage({ src, alt, detections, activeLabel, className = '' }: Props) {
  const places = placeTags(detections)
  return (
    <div className={`relative overflow-hidden rounded-md bg-plate-dark ${className}`}>
      <img src={src} alt={alt} className="block h-auto w-full" />
      {detections.map((detection, index) => {
        const { x1, y1, x2, y2 } = detection.box
        const dimmed = activeLabel != null && activeLabel !== detection.label
        const place = places[index]
        return (
          <div
            key={index}
            className={`pointer-events-none absolute rounded-sm border-2 border-vermilion transition-opacity duration-200 ${
              dimmed ? 'opacity-25' : 'opacity-100'
            }`}
            style={{
              left: `${x1 * 100}%`,
              top: `${y1 * 100}%`,
              width: `${(x2 - x1) * 100}%`,
              height: `${(y2 - y1) * 100}%`,
            }}
          >
            <span
              className={`figures absolute -left-0.5 whitespace-nowrap rounded-sm bg-vermilion-deep px-1.5 py-0.5 text-xs font-semibold text-white sm:text-sm ${
                POSITION[place]
              }`}
            >
              {detection.label} {percent(detection.confidence)}
            </span>
          </div>
        )
      })}
    </div>
  )
}
