import { useEffect, useMemo, type Ref } from 'react'
import * as THREE from 'three'

export type PanelSide = 'left' | 'right'

export interface CoverArtworkMetrics {
  textureWidth: number
  textureHeight: number
  /** Horizontal pixel coordinate of the outer vertical edge of the panel */
  outerX: number
  /** Horizontal pixel coordinate of the center seam edge of the panel */
  seamX: number
  /** Horizontal pixel coordinate of any artwork overhanging past the seam */
  overhangX: number
  /** Top opaque pixel coordinate */
  topY: number
  /** Bottom opaque pixel coordinate */
  bottomY: number
}

interface GatefoldPanelProps {
  side: PanelSide
  panelWidth: number
  panelHeight: number
  thickness: number
  texture: THREE.Texture
  paperGrainTexture: THREE.Texture
  metrics: CoverArtworkMetrics
  /** Shared reference aspect ratio so left and right panels keep identical vertical scale */
  sharedArtworkAspect: number
  /** Optional ref to the outer-edge hinge pivot group for animation */
  hingeRef?: Ref<THREE.Group>
}

interface PanelUvLayout {
  planeWidth: number
  planeCenterX: number
  uLeft: number
  uRight: number
  vMin: number
  vMax: number
}

function computePanelUvLayout(
  side: PanelSide,
  panelWidth: number,
  panelHeight: number,
  metrics: CoverArtworkMetrics,
  sharedArtworkAspect: number,
): PanelUvLayout {
  const {
    textureWidth,
    textureHeight,
    outerX,
    seamX,
    overhangX,
    topY,
    bottomY,
  } = metrics

  const panelAspect = panelWidth / panelHeight
  const fullBodyPxW = Math.abs(seamX - outerX)
  const fullBodyPxH = bottomY - topY
  const overhangPxW = Math.abs(overhangX - seamX)

  const vTopFull = 1 - topY / textureHeight
  const vBottomFull = 1 - bottomY / textureHeight
  const vSpanFull = vTopFull - vBottomFull
  const vCenter = 0.5 * (vTopFull + vBottomFull)

  let visibleBodyPxW: number
  let vMin: number
  let vMax: number

  if (panelAspect >= sharedArtworkAspect) {
    // Wider than the artwork: match panel width and crop symmetrically vertically
    visibleBodyPxW = fullBodyPxW
    const visibleVFraction = sharedArtworkAspect / panelAspect
    const visibleVSpan = vSpanFull * visibleVFraction
    vMin = vCenter - visibleVSpan * 0.5
    vMax = vCenter + visibleVSpan * 0.5
  } else {
    // Narrower than the artwork (tall mobile screens): match full height and crop outer edge, keeping seam pinned
    vMin = vBottomFull
    vMax = vTopFull
    const visibleWidthFraction = panelAspect / (fullBodyPxW / fullBodyPxH)
    visibleBodyPxW = Math.min(fullBodyPxW, fullBodyPxW * visibleWidthFraction)
  }

  const pxPerWorldUnitX = visibleBodyPxW / panelWidth
  const overhangWorldW = overhangPxW / pxPerWorldUnitX
  const planeWidth = panelWidth + overhangWorldW

  if (side === 'left') {
    const uOuterVisible = (seamX - visibleBodyPxW) / textureWidth
    const uOverhang = overhangX / textureWidth
    return {
      planeWidth,
      planeCenterX: planeWidth * 0.5,
      uLeft: uOuterVisible,
      uRight: uOverhang,
      vMin,
      vMax,
    }
  }

  const uOverhang = overhangX / textureWidth
  const uOuterVisible = (seamX + visibleBodyPxW) / textureWidth
  return {
    planeWidth,
    planeCenterX: -planeWidth * 0.5,
    uLeft: uOverhang,
    uRight: uOuterVisible,
    vMin,
    vMax,
  }
}

export function GatefoldPanel({
  side,
  panelWidth,
  panelHeight,
  thickness,
  texture,
  paperGrainTexture,
  metrics,
  sharedArtworkAspect,
  hingeRef,
}: GatefoldPanelProps) {
  const isLeft = side === 'left'
  const hingeX = isLeft ? -panelWidth : panelWidth
  const bodyCenterX = isLeft ? panelWidth * 0.5 : -panelWidth * 0.5

  const uvLayout = useMemo(
    () =>
      computePanelUvLayout(
        side,
        panelWidth,
        panelHeight,
        metrics,
        sharedArtworkAspect,
      ),
    [side, panelWidth, panelHeight, metrics, sharedArtworkAspect],
  )

  // Cardstock body materials: [right, left, top, bottom, front-substrate, back-inner]
  const bodyMaterials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      color: '#e2d6c3',
      roughness: 0.94,
      metalness: 0.01,
      bumpMap: paperGrainTexture,
      bumpScale: 0.0025,
    })
    const frontSubstrateMat = new THREE.MeshStandardMaterial({
      color: '#efe5d6',
      roughness: 0.9,
      metalness: 0.01,
    })
    const backInnerMat = new THREE.MeshStandardMaterial({
      color: '#f4ede2',
      roughness: 0.9,
      metalness: 0.01,
      bumpMap: paperGrainTexture,
      bumpScale: 0.002,
    })

    return [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      frontSubstrateMat,
      backInnerMat,
    ]
  }, [paperGrainTexture])

  useEffect(() => {
    return () => {
      const unique = new Set(bodyMaterials)
      unique.forEach((mat) => mat.dispose())
    }
  }, [bodyMaterials])

  const frontGeometry = useMemo(() => {
    const geom = new THREE.PlaneGeometry(uvLayout.planeWidth, panelHeight)
    const uv = geom.attributes.uv as THREE.BufferAttribute
    // PlaneGeometry vertex order: top-left, top-right, bottom-left, bottom-right
    uv.setXY(0, uvLayout.uLeft, uvLayout.vMax)
    uv.setXY(1, uvLayout.uRight, uvLayout.vMax)
    uv.setXY(2, uvLayout.uLeft, uvLayout.vMin)
    uv.setXY(3, uvLayout.uRight, uvLayout.vMin)
    uv.needsUpdate = true
    return geom
  }, [uvLayout, panelHeight])

  useEffect(() => {
    return () => {
      frontGeometry.dispose()
    }
  }, [frontGeometry])

  // Distinct Z offsets per panel so center-edge artwork never z-fights
  const frontZ = thickness + (isLeft ? 0.003 : 0.0015)

  const handleCoverBeforeCompile = useMemo(() => {
    return (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        #ifdef USE_MAP
          float baseLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          // Sample up-left toward the key light to detect raised floral edges above recessed paper
          float upLeftNear = dot(texture2D(map, vMapUv + vec2(-0.0018, 0.0013)).rgb, vec3(0.299, 0.587, 0.114));
          float upLeftFar = dot(texture2D(map, vMapUv + vec2(-0.0038, 0.0028)).rgb, vec3(0.299, 0.587, 0.114));
          float overhang = clamp(max(upLeftNear, upLeftFar) - baseLum, 0.0, 0.4);
          float underFlowerShadow = smoothstep(0.015, 0.13, overhang);

          // Separate recessed cardstock tone (warmer/deeper) from raised floral & pearl highlights
          float reliefMask = smoothstep(0.58, 0.86, baseLum);
          vec3 tonalScale = mix(vec3(0.90, 0.85, 0.78), vec3(1.03, 1.02, 1.00), reliefMask);
          diffuseColor.rgb *= tonalScale;
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.80, 0.75, 0.69), underFlowerShadow * 0.75);
        #endif`,
      )
    }
  }, [])

  // Memoize position arrays so React re-renders never reset GSAP-animated transforms
  const hingePosition = useMemo<[number, number, number]>(
    () => [hingeX, 0, 0],
    [hingeX],
  )
  const bodyPosition = useMemo<[number, number, number]>(
    () => [bodyCenterX, 0, thickness * 0.5],
    [bodyCenterX, thickness],
  )
  const artworkPosition = useMemo<[number, number, number]>(
    () => [uvLayout.planeCenterX, 0, frontZ],
    [uvLayout.planeCenterX, frontZ],
  )

  return (
    <group
      ref={hingeRef}
      name={`${side}-hinge-pivot`}
      position={hingePosition}
    >
      {/* Solid 3D cardstock slab with visible paper edges and reverse paper material */}
      <mesh
        name={`${side}-cardstock-body`}
        position={bodyPosition}
        material={bodyMaterials}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[panelWidth, panelHeight, thickness]} />
      </mesh>

      {/* Front PNG artwork layer preserving transparency and aspect ratio */}
      <mesh
        name={`${side}-cover-artwork`}
        geometry={frontGeometry}
        position={artworkPosition}
        renderOrder={isLeft ? 2 : 1}
        receiveShadow
      >
        <meshStandardMaterial
          map={texture}
          transparent
          alphaTest={0.02}
          depthWrite
          roughness={0.68}
          metalness={0.05}
          bumpMap={texture}
          bumpScale={0.028}
          onBeforeCompile={handleCoverBeforeCompile}
          customProgramCacheKey={() => 'cover-relief-depth-v1'}
        />
      </mesh>
    </group>
  )
}
