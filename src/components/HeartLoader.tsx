import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'

const HEART_CENTER_X = 398
const SVG_BASE_HEIGHT = 340

// Handwritten J inside the larger left heart
const INITIAL_J_TOP_PATH = 'M 280 114 C 298 110, 316 110, 326 113'
const INITIAL_J_STEM_PATH =
  'M 308 112 C 306 140, 304 164, 296 178 C 288 190, 272 188, 270 174'

// Handwritten E inside the smaller right heart
const INITIAL_E_OUTER_PATH =
  'M 514 148 C 494 146, 484 150, 482 166 C 480 184, 490 192, 516 188'
const INITIAL_E_BAR_PATH = 'M 482 168 C 494 167, 502 167, 510 168'

function buildFullBleedHeartPath(leftX: number, rightX: number): string {
  // Smooth entry curve from outside the left edge of the viewport into the large left heart
  const entrySpan = 200 - leftX
  const entryCtrl1X = Math.round(leftX + entrySpan * 0.42)
  const entryCtrl2X = Math.round(leftX + entrySpan * 0.78)

  // Smooth exit curve from the smaller right heart out past the right edge of the viewport
  const exitSpan = rightX - 600
  const exitCtrl1X = Math.round(600 + exitSpan * 0.34)
  const exitCtrl2X = Math.round(600 + exitSpan * 0.72)

  return [
    `M ${leftX} 298`,
    `C ${entryCtrl1X} 298, ${entryCtrl2X} 290, 200 268`,
    'C 256 250, 306 224, 348 196',
    'C 396 166, 418 116, 400 76',
    'C 382 36, 326 42, 304 90',
    'C 284 38, 224 36, 206 82',
    'C 186 132, 228 202, 290 266',
    'C 304 280, 304 298, 292 299',
    'C 280 300, 282 278, 300 264',
    'C 354 224, 478 238, 546 202',
    'C 582 182, 590 142, 572 116',
    'C 554 90, 514 98, 498 132',
    'C 484 96, 442 96, 430 130',
    'C 416 166, 446 212, 514 244',
    'C 548 260, 576 270, 600 276',
    `C ${exitCtrl1X} 284, ${exitCtrl2X} 286, ${rightX} 278`,
  ].join(' ')
}

interface HeartLoaderProps {
  /** Stop looping and clear the drawing as soon as the cover begins fading in */
  stopping: boolean
  /** Called once the complete J & E heart drawing cycle has been displayed */
  onDrawCycleReady?: () => void
  /** Called when the moving pen pauses/fades so heavy GPU uploads won't cause stutter */
  onUploadWindow?: () => void
}

function initStrokeDash(path: SVGPathElement | null, hidden: boolean): number {
  if (!path) return 0
  const length = path.getTotalLength()
  path.style.strokeDasharray = `${length}`
  path.style.strokeDashoffset = hidden ? `${length}` : '0'
  return length
}

export function HeartLoader({
  stopping,
  onDrawCycleReady,
  onUploadWindow,
}: HeartLoaderProps) {
  const artworkGroupRef = useRef<SVGGElement>(null)
  const heartPathRef = useRef<SVGPathElement>(null)
  const jTopRef = useRef<SVGPathElement>(null)
  const jStemRef = useRef<SVGPathElement>(null)
  const eOuterRef = useRef<SVGPathElement>(null)
  const eBarRef = useRef<SVGPathElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)

  const [viewportWidth, setViewportWidth] = useState<number>(() => {
    if (typeof window === 'undefined') return 1280
    return window.innerWidth
  })

  const onDrawCycleReadyRef = useRef(onDrawCycleReady)
  const onUploadWindowRef = useRef(onUploadWindow)

  useEffect(() => {
    onDrawCycleReadyRef.current = onDrawCycleReady
  }, [onDrawCycleReady])

  useEffect(() => {
    onUploadWindowRef.current = onUploadWindow
  }, [onUploadWindow])

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const { viewBox, svgHeight, continuousPath, jStartTime, eStartTime } =
    useMemo(() => {
      const clampedHeight = Math.max(
        240,
        Math.min(SVG_BASE_HEIGHT, viewportWidth * 0.46),
      )
      const scale = clampedHeight / SVG_BASE_HEIGHT
      const visibleSvgW = Math.max(460, viewportWidth / scale)
      const viewMinX = HEART_CENTER_X - visibleSvgW * 0.5
      const leftX = Math.min(120, Math.round(viewMinX - 4))
      const rightX = Math.max(680, Math.round(viewMinX + visibleSvgW + 8))

      const entryLen = 200 - leftX
      const exitLen = rightX - 600
      const approxTotal = entryLen + 1180 + exitLen
      const drawDuration = 1.65
      const largeDoneTime = ((entryLen + 560) / approxTotal) * drawDuration
      const smallDoneTime = ((entryLen + 1060) / approxTotal) * drawDuration

      return {
        viewBox: `${viewMinX.toFixed(1)} 0 ${visibleSvgW.toFixed(1)} ${SVG_BASE_HEIGHT}`,
        svgHeight: clampedHeight,
        continuousPath: buildFullBleedHeartPath(leftX, rightX),
        jStartTime: Math.max(0.32, largeDoneTime - 0.22),
        eStartTime: Math.max(0.82, smallDoneTime - 0.22),
      }
    }, [viewportWidth])

  useLayoutEffect(() => {
    if (stopping) {
      timelineRef.current?.kill()
      timelineRef.current = null
      return
    }

    const group = artworkGroupRef.current
    const heartPath = heartPathRef.current
    const jTop = jTopRef.current
    const jStem = jStemRef.current
    const eOuter = eOuterRef.current
    const eBar = eBarRef.current

    if (!group || !heartPath || !jTop || !jStem || !eOuter || !eBar) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      initStrokeDash(heartPath, false)
      initStrokeDash(jTop, false)
      initStrokeDash(jStem, false)
      initStrokeDash(eOuter, false)
      initStrokeDash(eBar, false)
      group.style.opacity = '1'
      onUploadWindowRef.current?.()
      onDrawCycleReadyRef.current?.()
      return
    }

    const heartLen = initStrokeDash(heartPath, true)
    const jTopLen = initStrokeDash(jTop, true)
    const jStemLen = initStrokeDash(jStem, true)
    const eOuterLen = initStrokeDash(eOuter, true)
    const eBarLen = initStrokeDash(eBar, true)

    // Build a paused timeline and advance it with clamped frame deltas so
    // heavy WebGL texture uploads never cause the pen drawing to skip ahead.
    const tl = gsap.timeline({ paused: true })
    timelineRef.current = tl

    tl.set(group, { opacity: 1 })
      .set(heartPath, { strokeDashoffset: heartLen })
      .set(jTop, { strokeDashoffset: jTopLen })
      .set(jStem, { strokeDashoffset: jStemLen })
      .set(eOuter, { strokeDashoffset: eOuterLen })
      .set(eBar, { strokeDashoffset: eBarLen })
      // Continuous pen stroke at a steady natural handwriting flow from left to right
      .to(heartPath, {
        strokeDashoffset: 0,
        duration: 1.65,
        ease: 'none',
      })
      // Handwritten J revealed as the large left heart forms
      .to(
        jTop,
        {
          strokeDashoffset: 0,
          duration: 0.14,
          ease: 'sine.out',
        },
        jStartTime,
      )
      .to(
        jStem,
        {
          strokeDashoffset: 0,
          duration: 0.28,
          ease: 'sine.inOut',
        },
        jStartTime + 0.09,
      )
      // Handwritten E revealed as the smaller right heart forms
      .to(
        eOuter,
        {
          strokeDashoffset: 0,
          duration: 0.26,
          ease: 'sine.inOut',
        },
        eStartTime,
      )
      .to(
        eBar,
        {
          strokeDashoffset: 0,
          duration: 0.12,
          ease: 'sine.out',
        },
        eStartTime + 0.2,
      )
      // Brief pause showing the finished drawing, then fade out cleanly before next loop
      .to({}, { duration: 0.22 })
      .to(group, {
        opacity: 0,
        duration: 0.28,
        ease: 'sine.inOut',
      })

    const uploadWindowTime = 1.65 + 0.04
    const cycleReadyTime = 1.65 + 0.22
    const totalDuration = tl.duration()
    let elapsed = 0
    let lastNow = performance.now()
    let uploadNotified = false
    let cycleNotified = false
    let rafId = 0

    tl.time(0, true)

    const tick = (now: number) => {
      const rawDt = (now - lastNow) / 1000
      lastNow = now
      // Cap single-frame advance to 33ms so no curve segment is ever missed
      const dt = Math.min(Math.max(rawDt, 0), 0.033)
      elapsed += dt

      if (elapsed >= totalDuration) {
        elapsed = elapsed % totalDuration
      }

      if (!uploadNotified && elapsed >= uploadWindowTime) {
        uploadNotified = true
        onUploadWindowRef.current?.()
      }

      if (!cycleNotified && elapsed >= cycleReadyTime) {
        cycleNotified = true
        onDrawCycleReadyRef.current?.()
      }

      tl.time(elapsed, true)
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      tl.kill()
      timelineRef.current = null
    }
  }, [continuousPath, jStartTime, eStartTime, stopping])

  return (
    <div
      className={`heart-loader${stopping ? ' is-stopped' : ''}`}
      aria-hidden="true"
    >
      <svg
        className="heart-loader-svg"
        viewBox={viewBox}
        style={{ height: `${svgHeight}px` }}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="heart-loader-gold"
            x1="0%"
            y1="50%"
            x2="100%"
            y2="40%"
          >
            <stop offset="0%" stopColor="#ad8242" />
            <stop offset="48%" stopColor="#946b31" />
            <stop offset="100%" stopColor="#b4894a" />
          </linearGradient>
        </defs>

        <g ref={artworkGroupRef} stroke="url(#heart-loader-gold)">
          <path
            ref={heartPathRef}
            d={continuousPath}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={jTopRef}
            d={INITIAL_J_TOP_PATH}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={jStemRef}
            d={INITIAL_J_STEM_PATH}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={eOuterRef}
            d={INITIAL_E_OUTER_PATH}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={eBarRef}
            d={INITIAL_E_BAR_PATH}
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  )
}
