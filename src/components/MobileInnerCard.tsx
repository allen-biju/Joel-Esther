import { useEffect, useState, type ReactNode } from 'react'

interface MobileInnerCardProps {
  children?: ReactNode
  /** Pulls initial flow slightly into the open lower arch of top.png */
  overlayTopArch?: boolean
}

/**
 * Builds a seamless vertically-tileable data URL from /assets/inner/middle.png
 * by trimming its transparent 3px bottom / 2px right border and mirror-pairing
 * two tiles vertically so repeat-y produces zero horizontal seams.
 */
function useSeamlessMiddleTile(src: string): string {
  const [tileUrl, setTileUrl] = useState<string>(src)

  useEffect(() => {
    let cancelled = false
    const img = new Image()
    img.src = src

    img.onload = () => {
      if (cancelled) return
      // Trim 2px right and 3px bottom transparent anti-aliased rows measured on middle.png
      const cropW = Math.max(1, img.naturalWidth - 2)
      const cropH = Math.max(1, img.naturalHeight - 3)

      const canvas = document.createElement('canvas')
      canvas.width = cropW
      canvas.height = cropH * 2
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // Top half: upright tile
      ctx.drawImage(img, 0, 0, cropW, cropH, 0, 0, cropW, cropH)

      // Bottom half: vertically mirrored tile so top & bottom edges match seamlessly
      ctx.save()
      ctx.translate(0, cropH * 2)
      ctx.scale(1, -1)
      ctx.drawImage(img, 0, 0, cropW, cropH, 0, 0, cropW, cropH)
      ctx.restore()

      try {
        const dataUrl = canvas.toDataURL('image/png')
        if (!cancelled) {
          setTileUrl(dataUrl)
        }
      } catch {
        // Keep original src fallback if canvas export fails
      }
    }

    return () => {
      cancelled = true
    }
  }, [src])

  return tileUrl
}

export function MobileInnerCard({
  children,
  overlayTopArch = true,
}: MobileInnerCardProps) {
  const middleTileUrl = useSeamlessMiddleTile('/assets/inner/middle.png')

  return (
    <div
      className={`mobile-inner-card${overlayTopArch ? ' has-arch-flow' : ''}`}
    >
      <img
        src="/assets/inner/top.png"
        alt=""
        className="mobile-inner-cap mobile-inner-top"
        draggable={false}
      />

      <div
        className="mobile-inner-middle"
        style={{ backgroundImage: `url("${middleTileUrl}")` }}
      >
        <div className="mobile-inner-middle-content">{children}</div>
      </div>

      <img
        src="/assets/inner/bottom.png"
        alt=""
        className="mobile-inner-cap mobile-inner-bottom"
        draggable={false}
      />
    </div>
  )
}
