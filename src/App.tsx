import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { GatefoldScene, type GatefoldStage } from './components/GatefoldScene'
import { HeartLoader } from './components/HeartLoader'
import { MobileInnerCard } from './components/MobileInnerCard'
import { MobileInvitationContent } from './components/MobileInvitationContent'
import './App.css'

const MOBILE_LAYOUT_QUERY = '(max-width: 768px)'

function useIsMobileLayout(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(MOBILE_LAYOUT_QUERY).matches
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia(MOBILE_LAYOUT_QUERY)
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return isMobile
}

interface ErrorBoundaryProps {
  onError: () => void
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

class SceneErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Failed to initialize 3D wedding invitation:', error, info)
    this.props.onError()
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return null
    }
    return this.props.children
  }
}

function App() {
  const [stage, setStage] = useState<GatefoldStage>('closed')
  const [openRequested, setOpenRequested] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [drawCycleReady, setDrawCycleReady] = useState(false)
  const [allowGpuUpload, setAllowGpuUpload] = useState(false)
  const [loaderMounted, setLoaderMounted] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const isMobile = useIsMobileLayout()

  const canRevealCover = sceneReady && drawCycleReady && !loadError

  const handleRequestOpen = useCallback(() => {
    setOpenRequested(true)
  }, [])

  const handleSceneReady = useCallback(() => {
    setSceneReady(true)
  }, [])

  const handleDrawCycleReady = useCallback(() => {
    setDrawCycleReady(true)
  }, [])

  const handleUploadWindow = useCallback(() => {
    setAllowGpuUpload(true)
  }, [])

  const handleSceneError = useCallback(() => {
    setLoadError(true)
  }, [])

  useEffect(() => {
    if (!canRevealCover) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const id = requestAnimationFrame(() => setLoaderMounted(false))
      return () => cancelAnimationFrame(id)
    }
  }, [canRevealCover])

  useEffect(() => {
    const root = document.documentElement
    const isScrollable = stage === 'open' && isMobile
    root.classList.toggle('is-invitation-scrollable', isScrollable)
    return () => {
      root.classList.remove('is-invitation-scrollable')
    }
  }, [stage, isMobile])

  return (
    <main
      className={`invitation-stage${stage === 'open' && isMobile ? ' is-scrollable' : ''}`}
      aria-label="Joel and Esther Wedding Invitation"
      data-gatefold-stage={stage}
    >
      {/* Underlying invitation surface revealed as covers open */}
      <section
        className={`invitation-underlay${stage === 'opening' || stage === 'open' ? ' is-revealed' : ''}${isMobile ? ' is-mobile' : ''}`}
        aria-label="Wedding invitation interior"
        aria-hidden={stage !== 'open'}
      >
        <div className="invitation-underlay-card">
          {isMobile ? (
            <MobileInnerCard>
              <MobileInvitationContent
                revealed={stage === 'opening' || stage === 'open'}
              />
            </MobileInnerCard>
          ) : (
            <div className="invitation-underlay-frame" />
          )}
        </div>
      </section>

      {/* Accessible keyboard trigger centred over the seal once 3D cover is revealed */}
      {canRevealCover && stage === 'closed' && !openRequested && (
        <button
          type="button"
          className="seal-a11y-trigger"
          onClick={handleRequestOpen}
          aria-label="Break seal and open wedding invitation"
        >
          Open Invitation
        </button>
      )}

      {/* Full-screen transparent 3D gatefold layer; yields pointer events once revealed */}
      <div
        className={`gatefold-canvas-layer${stage === 'open' ? ' is-passthrough' : ''}`}
      >
        <SceneErrorBoundary onError={handleSceneError}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0, 12], fov: 35, near: 0.1, far: 100 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.26,
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (event) => {
                event.preventDefault()
                if (!sceneReady) {
                  setLoadError(true)
                }
              })
            }}
          >
            <Suspense fallback={null}>
              <GatefoldScene
                stage={stage}
                openRequested={openRequested}
                onRequestOpen={handleRequestOpen}
                onStageChange={setStage}
                onSceneReady={handleSceneReady}
                allowGpuUpload={allowGpuUpload}
              />
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      </div>

      {/* Dedicated initial loading screen; fades out only after 3D cover renders and drawing completes */}
      {loaderMounted && (
        <div
          className={`invitation-loading-screen${canRevealCover ? ' is-fading' : ''}`}
          role="status"
          aria-live="polite"
          aria-busy={!canRevealCover && !loadError}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && canRevealCover) {
              setLoaderMounted(false)
            }
          }}
        >
          <div className="invitation-loading-content">
            {loadError ? (
              <div className="invitation-loading-error">
                <p className="invitation-loading-label">
                  Unable to load the invitation
                </p>
                <button
                  type="button"
                  className="invitation-loading-retry"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <HeartLoader
                  stopping={canRevealCover}
                  onDrawCycleReady={handleDrawCycleReady}
                  onUploadWindow={handleUploadWindow}
                />
                <span className="sr-only">Preparing your wedding invitation</span>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export default App
