import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react'
import { type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'

export interface SealArtworkMetrics {
  textureWidth: number
  textureHeight: number
  minX: number
  maxX: number
  minY: number
  maxY: number
}

const SEAL_METRICS: SealArtworkMetrics = {
  textureWidth: 4419,
  textureHeight: 6250,
  minX: 1864,
  maxX: 2554,
  minY: 1862,
  maxY: 2807,
}

interface ShardSpec {
  id: string
  /** Normalized anchor point inside [-0.5, 0.5] */
  anchor: [number, number]
  /** Normalized boundary loop in CCW order around anchor */
  ring: Array<[number, number]>
  /** Target burst offsets in world/rotation units during break animation */
  velocity: {
    dx: number
    dy: number
    dz: number
    rx: number
    ry: number
    rz: number
  }
}

const SHARD_SPECS: ShardSpec[] = [
  {
    id: 'tl',
    anchor: [-0.25, 0.25],
    ring: [
      [-0.5, 0.5],
      [-0.5, 0.04],
      [-0.22, -0.02],
      [0, 0],
      [-0.03, 0.22],
      [0.04, 0.5],
    ],
    velocity: { dx: -0.26, dy: 0.16, dz: 0.24, rx: -0.28, ry: -0.46, rz: 0.3 },
  },
  {
    id: 'tr',
    anchor: [0.25, 0.25],
    ring: [
      [0.04, 0.5],
      [-0.03, 0.22],
      [0, 0],
      [0.2, 0.03],
      [0.5, -0.03],
      [0.5, 0.5],
    ],
    velocity: { dx: 0.28, dy: 0.14, dz: 0.28, rx: -0.22, ry: 0.48, rz: -0.34 },
  },
  {
    id: 'br',
    anchor: [0.25, -0.25],
    ring: [
      [0, 0],
      [0.02, -0.2],
      [-0.05, -0.5],
      [0.5, -0.5],
      [0.5, -0.03],
      [0.2, 0.03],
    ],
    velocity: { dx: 0.22, dy: -0.24, dz: 0.2, rx: 0.3, ry: 0.4, rz: -0.26 },
  },
  {
    id: 'bl',
    anchor: [-0.25, -0.25],
    ring: [
      [-0.5, 0.04],
      [-0.5, -0.5],
      [-0.05, -0.5],
      [0.02, -0.2],
      [0, 0],
      [-0.22, -0.02],
    ],
    velocity: { dx: -0.23, dy: -0.26, dz: 0.22, rx: 0.28, ry: -0.42, rz: 0.26 },
  },
]

function buildShardGeometry(
  spec: ShardSpec,
  width: number,
  height: number,
  uMin: number,
  uMax: number,
  vMin: number,
  vMax: number,
): THREE.BufferGeometry {
  const [ax, ay] = spec.anchor
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []

  const pushVertex = (nx: number, ny: number) => {
    positions.push((nx - ax) * width, (ny - ay) * height, 0)
    normals.push(0, 0, 1)
    uvs.push(
      uMin + (nx + 0.5) * (uMax - uMin),
      vMin + (ny + 0.5) * (vMax - vMin),
    )
  }

  for (let i = 0; i < spec.ring.length; i++) {
    const [bx, by] = spec.ring[i]
    const [cx, cy] = spec.ring[(i + 1) % spec.ring.length]
    pushVertex(ax, ay)
    pushVertex(bx, by)
    pushVertex(cx, cy)
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geom
}

export interface GatefoldSealHandle {
  /** Populates a GSAP timeline with the seal press, fracture, and full disappearance */
  appendBreakAnimation: (
    tl: gsap.core.Timeline,
    reducedMotion: boolean,
  ) => void
}

interface GatefoldSealProps {
  /** Height of the closed cover panels in world units, used to keep seal scale consistent */
  panelHeight: number
  /** Reference artwork height in pixels for proportional seal sizing */
  referenceCardPixelHeight: number
  /** Z position of the front face of the cover panels */
  coverFrontZ: number
  texture: THREE.Texture
  paperGrainTexture: THREE.Texture
  interactive: boolean
  onActivate: () => void
}

export const GatefoldSeal = forwardRef<GatefoldSealHandle, GatefoldSealProps>(
  function GatefoldSeal(
    {
      panelHeight,
      referenceCardPixelHeight,
      coverFrontZ,
      texture,
      paperGrainTexture,
      interactive,
      onActivate,
    },
    ref,
  ) {
    const rootRef = useRef<THREE.Group>(null)
    const intactMeshRef = useRef<THREE.Mesh>(null)
    const intactMatRef = useRef<THREE.MeshStandardMaterial>(null)
    const shardsGroupRef = useRef<THREE.Group>(null)
    const shardMeshRefs = useRef<Array<THREE.Mesh | null>>([])
    const shardMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([])
    const pointerDownRef = useRef<{
      id: number
      x: number
      y: number
    } | null>(null)

    // Visually in front of both cover panels (left front art sits at coverFrontZ + 0.003)
    const sealZ = coverFrontZ + 0.012

    const { sealWidth, sealHeight, intactGeometry, shardGeometries } =
      useMemo(() => {
        const { textureWidth, textureHeight, minX, maxX, minY, maxY } =
          SEAL_METRICS

        const sealPxW = maxX - minX
        const sealPxH = maxY - minY
        const worldUnitsPerPx = panelHeight / referenceCardPixelHeight
        const width = sealPxW * worldUnitsPerPx
        const height = sealPxH * worldUnitsPerPx

        const uMin = minX / textureWidth
        const uMax = maxX / textureWidth
        const vMax = 1 - minY / textureHeight
        const vMin = 1 - maxY / textureHeight

        const intact = new THREE.PlaneGeometry(width, height)
        const uv = intact.attributes.uv as THREE.BufferAttribute
        uv.setXY(0, uMin, vMax)
        uv.setXY(1, uMax, vMax)
        uv.setXY(2, uMin, vMin)
        uv.setXY(3, uMax, vMin)
        uv.needsUpdate = true

        const shards = SHARD_SPECS.map((spec) =>
          buildShardGeometry(spec, width, height, uMin, uMax, vMin, vMax),
        )

        return {
          sealWidth: width,
          sealHeight: height,
          intactGeometry: intact,
          shardGeometries: shards,
        }
      }, [panelHeight, referenceCardPixelHeight])

    useEffect(() => {
      return () => {
        intactGeometry.dispose()
        shardGeometries.forEach((geom) => geom.dispose())
      }
    }, [intactGeometry, shardGeometries])

    const customDepthMaterial = useMemo(() => {
      return new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: texture,
        alphaTest: 0.45,
      })
    }, [texture])

    useEffect(() => {
      return () => {
        customDepthMaterial.dispose()
      }
    }, [customDepthMaterial])

    // Reset hover cursor cleanly whenever interactivity ends or component unmounts
    useEffect(() => {
      if (!interactive) {
        document.body.style.cursor = ''
        if (intactMeshRef.current) {
          intactMeshRef.current.scale.set(1, 1, 1)
        }
      }
      return () => {
        document.body.style.cursor = ''
      }
    }, [interactive])

    useImperativeHandle(
      ref,
      () => ({
        appendBreakAnimation(tl, reducedMotion) {
          const root = rootRef.current
          const intactMesh = intactMeshRef.current
          const intactMat = intactMatRef.current
          const shardsGroup = shardsGroupRef.current
          if (!root || !intactMesh || !intactMat || !shardsGroup) return

          if (reducedMotion) {
            tl.to(intactMat, {
              opacity: 0,
              duration: 0.25,
              ease: 'power2.out',
            }).set(root, { visible: false })
            return
          }

          // 1. Subtle physical press into the paper surface
          tl.to(intactMesh.scale, {
            x: 0.93,
            y: 0.93,
            z: 0.93,
            duration: 0.12,
            ease: 'power2.out',
          })
            .to(
              root.position,
              {
                z: coverFrontZ + 0.005,
                duration: 0.12,
                ease: 'power2.out',
              },
              '<',
            )
            // 2. Crisp rebound & fracture swap from intact seal to 4 shards
            .to(intactMesh.scale, {
              x: 1.02,
              y: 1.02,
              z: 1.02,
              duration: 0.07,
              ease: 'power1.out',
            })
            .to(
              root.position,
              {
                z: sealZ + 0.008,
                duration: 0.07,
                ease: 'power1.out',
              },
              '<',
            )
            .set(intactMesh, { visible: false })
            .set(shardsGroup, { visible: true })

          // 3. Shards crack apart, tumble in 3D, and fade completely away
          const breakStart = tl.duration()
          SHARD_SPECS.forEach((spec, idx) => {
            const mesh = shardMeshRefs.current[idx]
            const mat = shardMatRefs.current[idx]
            if (!mesh || !mat) return

            const [ax, ay] = spec.anchor
            const baseX = ax * sealWidth
            const baseY = ay * sealHeight
            const { dx, dy, dz, rx, ry, rz } = spec.velocity

            tl.to(
              mesh.position,
              {
                x: baseX + dx * sealWidth,
                y: baseY + dy * sealHeight,
                z: dz,
                duration: 0.68,
                ease: 'power2.out',
              },
              breakStart,
            )
              .to(
                mesh.rotation,
                {
                  x: rx,
                  y: ry,
                  z: rz,
                  duration: 0.68,
                  ease: 'power2.out',
                },
                breakStart,
              )
              .to(
                mesh.scale,
                {
                  x: 0.88,
                  y: 0.88,
                  z: 0.88,
                  duration: 0.68,
                  ease: 'power2.in',
                },
                breakStart,
              )
              .to(
                mat,
                {
                  opacity: 0,
                  duration: 0.52,
                  delay: 0.16,
                  ease: 'power2.in',
                },
                breakStart,
              )
          })

          // Ensure seal is completely hidden before cover panels begin rotating
          tl.set(root, { visible: false })
        },
      }),
      [coverFrontZ, sealZ, sealWidth, sealHeight],
    )

    const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
      if (!interactive) return
      e.stopPropagation()
      document.body.style.cursor = 'pointer'
      if (intactMeshRef.current) {
        intactMeshRef.current.scale.set(1.03, 1.03, 1.03)
      }
    }

    const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
      if (!interactive) return
      e.stopPropagation()
      document.body.style.cursor = ''
      if (intactMeshRef.current) {
        intactMeshRef.current.scale.set(1, 1, 1)
      }
    }

    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
      if (!interactive) return
      e.stopPropagation()
      pointerDownRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }

    const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
      if (!interactive) return
      e.stopPropagation()
      const start = pointerDownRef.current
      pointerDownRef.current = null
      if (start && start.id === e.pointerId) {
        const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y)
        if (dist <= 24) {
          onActivate()
        }
      }
    }

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
      if (!interactive) return
      e.stopPropagation()
      onActivate()
    }

    const rootPosition = useMemo<[number, number, number]>(
      () => [0, 0, sealZ],
      [sealZ],
    )
    const shardPositions = useMemo<Array<[number, number, number]>>(
      () =>
        SHARD_SPECS.map((spec) => [
          spec.anchor[0] * sealWidth,
          spec.anchor[1] * sealHeight,
          0,
        ]),
      [sealWidth, sealHeight],
    )

    return (
      <group ref={rootRef} name="gatefold-seal-root" position={rootPosition}>
        {/* Generous invisible hit area for reliable mouse clicks and mobile taps */}
        {interactive && (
          <mesh
            name="gatefold-seal-hit-area"
            position={[0, 0, 0.005]}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
          >
            <planeGeometry args={[sealWidth * 1.35, sealHeight * 1.25]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}

        {/* Intact seal mesh shown in closed state and during initial tactile press */}
        <mesh
          ref={intactMeshRef}
          name="gatefold-seal-artwork"
          geometry={intactGeometry}
          renderOrder={5}
          castShadow
          receiveShadow
          customDepthMaterial={customDepthMaterial}
        >
          <meshStandardMaterial
            ref={intactMatRef}
            map={texture}
            transparent
            alphaTest={0.02}
            depthWrite
            roughness={0.74}
            metalness={0.05}
            bumpMap={paperGrainTexture}
            bumpScale={0.001}
          />
        </mesh>

        {/* Four fractured shard meshes activated during the seal-breaking sequence */}
        <group
          ref={shardsGroupRef}
          name="gatefold-seal-shards"
          visible={false}
        >
          {SHARD_SPECS.map((spec, idx) => (
            <mesh
              key={spec.id}
              ref={(el) => {
                shardMeshRefs.current[idx] = el
              }}
              name={`gatefold-seal-shard-${spec.id}`}
              geometry={shardGeometries[idx]}
              position={shardPositions[idx]}
              renderOrder={5}
            >
              <meshStandardMaterial
                ref={(el) => {
                  shardMatRefs.current[idx] = el
                }}
                map={texture}
                transparent
                alphaTest={0.01}
                depthWrite={false}
                roughness={0.74}
                metalness={0.05}
                bumpMap={paperGrainTexture}
                bumpScale={0.001}
              />
            </mesh>
          ))}
        </group>
      </group>
    )
  },
)
