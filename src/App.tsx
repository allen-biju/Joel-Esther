import { Suspense, useCallback, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { GatefoldScene, type GatefoldStage } from './components/GatefoldScene'
import './App.css'

function App() {
  const [stage, setStage] = useState<GatefoldStage>('closed')
  const [openRequested, setOpenRequested] = useState(false)

  const handleRequestOpen = useCallback(() => {
    setOpenRequested((alreadyRequested) => {
      if (alreadyRequested) return true
      return true
    })
  }, [])

  return (
    <main
      className="invitation-stage"
      aria-label="Joel and Esther Wedding Invitation"
      data-gatefold-stage={stage}
    >
      {/* Full-screen underlying invitation surface revealed as covers open */}
      <section
        className={`invitation-underlay${stage === 'opening' || stage === 'open' ? ' is-revealed' : ''}`}
        aria-label="Wedding invitation interior"
        aria-hidden={stage !== 'open'}
      >
        <div className="invitation-underlay-card">
          <div className="invitation-underlay-frame" />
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
            toneMappingExposure: 1.0,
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
