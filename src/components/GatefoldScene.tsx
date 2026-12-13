import { useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Environment, Lightformer, useTexture } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'
import leftCoverUrl from '../assets/cover/left-cover.png'
import rightCoverUrl from '../assets/cover/right-cover.png'
import sealUrl from '../assets/cover/seal.png'
import { GatefoldPanel, type CoverArtworkMetrics } from './GatefoldPanel'
import { GatefoldSeal, type GatefoldSealHandle } from './GatefoldSeal'

export type GatefoldStage = 'closed' | 'breaking' | 'opening' | 'open'

export const PANEL_THICKNESS = 0.06
const BACKDROP_Z = -0.14
const OPEN_ANGLE_RAD = THREE.MathUtils.degToRad(154)
const REFERENCE_CARD_PIXEL_HEIGHT = 6154

const LEFT_ARTWORK_METRICS: CoverArtworkMetrics = {
  textureWidth: 4419,
  textureHeight: 6250,
  outerX: 499,
  seamX: 2205,
  overhangX: 2205,
  topY: 1,
  bottomY: 6154,
}

const RIGHT_ARTWORK_METRICS: CoverArtworkMetrics = {
  textureWidth: 4419,
  textureHeight: 6250,
  seamX: 2458,
  outerX: 4185,
  overhangX: 2445,
  topY: 94,
  bottomY: 6248,
}

// Average panel width aspect so left & right artwork align pixel-for-pixel across the seam
const SHARED_ARTWORK_ASPECT = 1716.5 / REFERENCE_CARD_PIXEL_HEIGHT
// Combined closed gatefold aspect ratio (left + right panels)
const COMBINED_ARTWORK_ASPECT = SHARED_ARTWORK_ASPECT * 2
// Narrow-screen threshold: fill full viewport on phones & narrow portrait tablets
const NARROW_MAX_WIDTH_PX = 768
const NARROW_MAX_ASPECT = 0.8

function createPaperGrainTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    const imgData = ctx.createImageData(size, size)
    const data = imgData.data
    let seed = 1337
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let i = 0; i < data.length; i += 4) {
      const grain = 120 + Math.floor(nextRand() * 24)
      data[i] = grain
      data[i + 1] = grain
      data[i + 2] = grain
      data[i + 3] = 255
    }
    ctx.putImageData(imgData, 0, 0)

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 0.75
    for (let i = 0; i < 90; i++) {
      const x = nextRand() * size
      const y = nextRand() * size
      const len = 6 + nextRand() * 14
      const angle = nextRand() * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len)
      ctx.stroke()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(4, 6)
  texture.needsUpdate = true
  return texture
}

function configureCoverTexture(
  texture: THREE.Texture,
  maxAnisotropy: number,
): void {
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = Math.min(8, maxAnisotropy)
  texture.generateMipmaps = true
  texture.needsUpdate = true
}

interface GatefoldSceneProps {
  stage: GatefoldStage
  openRequested: boolean
  onRequestOpen: () => void
  onStageChange: (nextStage: GatefoldStage) => void
}

export function GatefoldScene({
  stage,
  openRequested,
  onRequestOpen,
  onStageChange,
}: GatefoldSceneProps) {
  const { camera, size, gl } = useThree()
  const [leftTexture, rightTexture, sealTexture] = useTexture([
    leftCoverUrl,
    rightCoverUrl,
    sealUrl,
  ])

  const sealRef = useRef<GatefoldSealHandle>(null)
  const leftHingeRef = useRef<THREE.Group>(null)
  const rightHingeRef = useRef<THREE.Group>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const onStageChangeRef = useRef(onStageChange)

  useEffect(() => {
    onStageChangeRef.current = onStageChange
  }, [onStageChange])

  const paperGrainTexture = useMemo(() => createPaperGrainTexture(), [])

  useEffect(() => {
    return () => {
      paperGrainTexture.dispose()
    }
  }, [paperGrainTexture])

  useEffect(() => {
    const maxAnisotropy = gl.capabilities.getMaxAnisotropy()
    configureCoverTexture(leftTexture, maxAnisotropy)
    configureCoverTexture(rightTexture, maxAnisotropy)
    configureCoverTexture(sealTexture, maxAnisotropy)
  }, [leftTexture, rightTexture, sealTexture, gl])

  // Kill active GSAP timeline only on actual unmount
  useEffect(() => {
    return () => {
      timelineRef.current?.kill()
      timelineRef.current = null
    }
  }, [])

  // Choreograph the complete opening sequence: seal break -> left panel -> right panel -> open
  useEffect(() => {
    if (!openRequested || timelineRef.current) return

    const seal = sealRef.current
    const leftHinge = leftHingeRef.current
    const rightHinge = rightHingeRef.current
    if (!seal || !leftHinge || !rightHinge) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    onStageChangeRef.current('breaking')

    const tl = gsap.timeline({
      onComplete: () => {
        onStageChangeRef.current('open')
      },
    })
    timelineRef.current = tl

    // 1. Seal tactile press, break, and complete disappearance
    seal.appendBreakAnimation(tl, reducedMotion)

    // 2. Begin cover opening after seal has completely disappeared
    tl.call(() => {
      onStageChangeRef.current('opening')
    })

    if (reducedMotion) {
      tl.to(leftHinge.rotation, {
        y: -OPEN_ANGLE_RAD,
        duration: 0.45,
        ease: 'power2.out',
      }).to(
        rightHinge.rotation,
        {
          y: OPEN_ANGLE_RAD,
          duration: 0.45,
          ease: 'power2.out',
        },
        '<+0.08',
      )
    } else {
      // 3. Left cover swings outward around outer-left vertical hinge
      tl.to(leftHinge.rotation, {
        y: -OPEN_ANGLE_RAD,
        duration: 1.65,
        ease: 'power2.inOut',
      })
        // 4. Right cover starts 0.25s after left starts, opening simultaneously
        .to(
          rightHinge.rotation,
          {
            y: OPEN_ANGLE_RAD,
            duration: 1.65,
            ease: 'power2.inOut',
          },
          '<+0.25',
        )
    }
  }, [openRequested])

  // Responsive gatefold sizing:
  // - Narrow / mobile viewports: fill 100vw x 100dvh using cover-style UV scaling
  // - Wide / desktop viewports: fit height to 100dvh and derive width from original aspect ratio
  const { panelWidth, panelHeight, backdropWidth, backdropHeight } = useMemo(() => {
    const perspCam = camera as THREE.PerspectiveCamera
    const vFovRad = THREE.MathUtils.degToRad(perspCam.fov || 35)
    const distanceToFront = Math.max(1, perspCam.position.z - PANEL_THICKNESS)
    const frontViewH = 2 * distanceToFront * Math.tan(vFovRad * 0.5)
    const aspect = size.width / Math.max(1, size.height)
    const frontViewW = frontViewH * aspect

    const isNarrowViewport =
      aspect <= COMBINED_ARTWORK_ASPECT ||
      (size.width <= NARROW_MAX_WIDTH_PX && aspect <= NARROW_MAX_ASPECT)

    const resolvedPanelHeight = frontViewH
    const resolvedPanelWidth = isNarrowViewport
      ? frontViewW * 0.5
      : resolvedPanelHeight * SHARED_ARTWORK_ASPECT

    const distanceToBackdrop = perspCam.position.z - BACKDROP_Z
    const backViewH = 2 * distanceToBackdrop * Math.tan(vFovRad * 0.5) * 1.05
    const backViewW = backViewH * aspect

    return {
      panelWidth: resolvedPanelWidth,
      panelHeight: resolvedPanelHeight,
      backdropWidth: backViewW,
      backdropHeight: backViewH,
    }
  }, [camera, size.width, size.height])

  const backdropPosition = useMemo<[number, number, number]>(
    () => [0, 0, BACKDROP_Z],
    [],
  )

  const shadowHalfW = Math.max(panelWidth * 2.1, backdropWidth * 0.6)
  const shadowHalfH = panelHeight * 0.7

  return (
    <>
      {/* Warm natural studio lighting for realistic cardstock depth and soft shadows */}
      <ambientLight intensity={0.78} color="#fffcf7" />

      <directionalLight
        position={[-4, 5, 10]}
        intensity={1.05}
        color="#fff8ee"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-camera-left={-shadowHalfW}
        shadow-camera-right={shadowHalfW}
        shadow-camera-top={shadowHalfH}
        shadow-camera-bottom={-shadowHalfH}
        shadow-bias={-0.00015}
        shadow-normalBias={0.01}
      />

      <directionalLight
        position={[5, -3, 8]}
        intensity={0.42}
        color="#f6f8ff"
      />

      {/* Local procedural studio reflection map (no external network HDR fetch) */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#fffaf2"
          position={[-3, 4, 6]}
          scale={[10, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.65}
          color="#f7f4ee"
          position={[4, -2, 6]}
          scale={[8, 8, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <group name="gatefold-invitation-root">
        {/* Shadow-receiving plane over the transparent canvas so 3D doors cast real shadows onto the DOM underlay */}
        <mesh
          name="inner-invitation-shadow-catcher"
          position={backdropPosition}
          receiveShadow
        >
          <planeGeometry args={[backdropWidth, backdropHeight]} />
          <shadowMaterial transparent opacity={0.22} color="#3b2d1c" />
        </mesh>

        {/* Left and right independent 3D gatefold cover panels */}
        <GatefoldPanel
          side="left"
          panelWidth={panelWidth}
          panelHeight={panelHeight}
          thickness={PANEL_THICKNESS}
          texture={leftTexture}
          paperGrainTexture={paperGrainTexture}
          metrics={LEFT_ARTWORK_METRICS}
          sharedArtworkAspect={SHARED_ARTWORK_ASPECT}
          hingeRef={leftHingeRef}
        />

        <GatefoldPanel
          side="right"
          panelWidth={panelWidth}
          panelHeight={panelHeight}
          thickness={PANEL_THICKNESS}
          texture={rightTexture}
          paperGrainTexture={paperGrainTexture}
          metrics={RIGHT_ARTWORK_METRICS}
          sharedArtworkAspect={SHARED_ARTWORK_ASPECT}
          hingeRef={rightHingeRef}
        />

        {/* Independent seal element centred over the seam, in front of both cover panels */}
        <GatefoldSeal
          ref={sealRef}
          panelHeight={panelHeight}
          referenceCardPixelHeight={REFERENCE_CARD_PIXEL_HEIGHT}
          coverFrontZ={PANEL_THICKNESS}
          texture={sealTexture}
          paperGrainTexture={paperGrainTexture}
          interactive={stage === 'closed'}
          onActivate={onRequestOpen}
        />
      </group>
    </>
  )
}
