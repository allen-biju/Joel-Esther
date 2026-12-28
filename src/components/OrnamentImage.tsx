import type { CSSProperties } from 'react'

export interface OrnamentCrop {
  /** Original asset width in pixels */
  canvasWidth: number
  /** Original asset height in pixels */
  canvasHeight: number
  /** Tight non-transparent bounding box [minX, minY, maxX, maxY] */
  bbox: readonly [number, number, number, number]
}

export const INNER_ORNAMENTS = {
  coupleOutline: {
    src: '/assets/inner/elements/couple_outline.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [534, 1009, 1251, 1830] as const,
    },
  },
  botanicalDivider: {
    src: '/assets/inner/elements/element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [659, 823, 1333, 1626] as const,
    },
  },
  goldenLeaves: {
    src: '/assets/inner/elements/golden_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [589, 866, 1180, 1298] as const,
    },
  },
  portraitFrame: {
    src: '/assets/inner/elements/frame_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [551, 458, 1634, 1970] as const,
    },
  },
  datePlaque: {
    src: '/assets/inner/elements/show_card_element.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [550, 1252, 1638, 1669] as const,
    },
  },
  sideFlowerLeft: {
    src: '/assets/inner/elements/side_flower_element_left.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [667, 481, 1518, 2121] as const,
    },
  },
  sideFlowerRight: {
    src: '/assets/inner/elements/side_flower_element_right.png',
    crop: {
      canvasWidth: 2188,
      canvasHeight: 2813,
      bbox: [836, 220, 1687, 1860] as const,
    },
  },
}

interface OrnamentImageProps {
  src: string
  crop: OrnamentCrop
  alt?: string
  className?: string
  style?: CSSProperties
}

/**
 * Renders a decorative asset tightly cropped to its opaque bounding box via CSS
 * without modifying or duplicating the original PNG file in public/assets.
 */
export function OrnamentImage({
  src,
  crop,
  alt = '',
  className,
  style,
}: OrnamentImageProps) {
  const [minX, minY, maxX, maxY] = crop.bbox
  const cropW = Math.max(1, maxX - minX)
  const cropH = Math.max(1, maxY - minY)

  const wrapperStyle: CSSProperties = {
    aspectRatio: `${cropW} / ${cropH}`,
    ...style,
  }

  const imgStyle: CSSProperties = {
    width: `${(crop.canvasWidth / cropW) * 100}%`,
    height: `${(crop.canvasHeight / cropH) * 100}%`,
    left: `${(-minX / cropW) * 100}%`,
    top: `${(-minY / cropH) * 100}%`,
  }

  return (
    <div
      className={className ? `ornament-crop ${className}` : 'ornament-crop'}
      style={wrapperStyle}
      aria-hidden={alt === ''}
    >
      <img
        src={src}
        alt={alt}
        className="ornament-crop-img"
        style={imgStyle}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </div>
  )
}
