import type { Detection } from '../lib/api'
import { DetectionImage, percent } from './DetectionImage'

type Props = { src: string; alt: string; detections: Detection[] }

// The plate is drawn in units where its width is 100 and a square photo
// sits in the middle with a margin for tags on each side.
const WIDTH = 100
const PHOTO = 52
const MARGIN = (WIDTH - PHOTO) / 2
const MIN_GAP = 10

type Tag = { detection: Detection; side: 'left' | 'right'; cx: number; cy: number; y: number }

function layout(detections: Detection[]): Tag[] {
  const tags: Tag[] = detections.map((detection) => {
    const cx = (detection.box.x1 + detection.box.x2) / 2
    const cy = (detection.box.y1 + detection.box.y2) / 2
    return {
      detection,
      side: cx < 0.5 ? 'left' : 'right',
      cx: MARGIN + cx * PHOTO,
      cy: cy * PHOTO,
      y: cy * PHOTO,
    }
  })
  // Keep tags on the same side from overlapping.
  for (const side of ['left', 'right'] as const) {
    const column = tags.filter((tag) => tag.side === side).sort((a, b) => a.y - b.y)
    column.forEach((tag, index) => {
      const floor = index === 0 ? 4 : column[index - 1].y + MIN_GAP
      tag.y = Math.min(Math.max(tag.y, floor), PHOTO - 4)
    })
  }
  return tags
}

/** Identification plate: each detection is tagged by a leader line, as in a field guide. */
export function SpecimenPlate({ src, alt, detections }: Props) {
  const tags = layout(detections)

  return (
    <>
      {/* Narrow screens have no margin for tags, so boxes carry the labels. */}
      <DetectionImage src={src} alt={alt} detections={detections} className="sm:hidden" />

      <div className="relative hidden sm:block" style={{ aspectRatio: `${WIDTH} / ${PHOTO}` }}>
        <img
          src={src}
          alt={alt}
          className="absolute top-0 h-full rounded-md object-cover"
          style={{ left: `${MARGIN}%`, width: `${PHOTO}%` }}
        />
        <svg
          viewBox={`0 0 ${WIDTH} ${PHOTO}`}
          className="absolute inset-0 size-full overflow-visible"
          aria-hidden="true"
        >
          {tags.map((tag, index) => {
            const edge = tag.side === 'left' ? MARGIN - 1 : WIDTH - MARGIN + 1
            const elbow = tag.side === 'left' ? MARGIN + 2.5 : WIDTH - MARGIN - 2.5
            return (
              <g key={index}>
                <polyline
                  points={`${tag.cx},${tag.cy} ${elbow},${tag.y} ${edge},${tag.y}`}
                  pathLength={1}
                  fill="none"
                  strokeWidth={0.3}
                  strokeLinejoin="round"
                  className="leader stroke-vermilion"
                  style={{ animationDelay: `${0.15 + index * 0.07}s` }}
                />
                <circle cx={tag.cx} cy={tag.cy} r={0.9} className="fill-vermilion" />
                <circle cx={tag.cx} cy={tag.cy} r={0.35} className="fill-white" />
              </g>
            )
          })}
        </svg>
        {tags.map((tag, index) => (
          <p
            key={index}
            className={`leader-tag absolute -translate-y-1/2 leading-tight ${
              tag.side === 'left' ? 'text-right' : 'text-left'
            }`}
            style={{
              top: `${(tag.y / PHOTO) * 100}%`,
              ...(tag.side === 'left'
                ? { right: `${WIDTH - MARGIN + 2}%` }
                : { left: `${WIDTH - MARGIN + 2}%` }),
              animationDelay: `${0.4 + index * 0.07}s`,
            }}
          >
            <span className="block text-lg font-bold text-ink lg:text-xl">{tag.detection.label}</span>
            <span className="figures block text-sm font-medium text-vermilion-deep">
              {percent(tag.detection.confidence)} confident
            </span>
          </p>
        ))}
      </div>
    </>
  )
}
