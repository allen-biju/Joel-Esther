import { Suspense, useCallback, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { GatefoldScene, type GatefoldStage } from './components/GatefoldScene'
import { MobileInnerCard } from './components/MobileInnerCard'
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

function App() {
  const [stage, setStage] = useState<GatefoldStage>('closed')
  const [openRequested, setOpenRequested] = useState(false)
  const isMobile = useIsMobileLayout()

  const handleRequestOpen = useCallback(() => {
    setOpenRequested(true)
  }, [])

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
            <MobileInnerCard />
          ) : (
            <div className="invitation-underlay-frame" />
          )}
        </div>
      </section>

      {/* Accessible keyboard trigger centred over the seal while closed */}
      {stage === 'closed' && !openRequested && (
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
        >
          <Suspense fallback={null}>
            <GatefoldScene
              stage={stage}
              openRequested={openRequested}
              onRequestOpen={handleRequestOpen}
              onStageChange={setStage}
            />
          </Suspense>
        </Canvas>
      </div>
    </main>
  )
}

export default App
