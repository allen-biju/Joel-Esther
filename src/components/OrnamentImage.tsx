import type { CSSProperties } from 'react'
import type { OrnamentCrop } from '../data/innerOrnaments'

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
