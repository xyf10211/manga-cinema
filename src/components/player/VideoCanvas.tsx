import { RefObject, useState, useRef, useEffect } from 'react'

interface VideoCanvasProps {
  videoRef: RefObject<HTMLVideoElement>
  isPlaying: boolean
  onTogglePlay: () => void
  visible: boolean
}

export default function VideoCanvas({ videoRef, isPlaying, onTogglePlay, visible }: VideoCanvasProps) {
  const [showOverlay, setShowOverlay] = useState(false)
  const overlayTimer = useRef<ReturnType<typeof setTimeout>>()

  const handleClick = () => {
    if (!visible) return
    onTogglePlay()
    setShowOverlay(true)
    clearTimeout(overlayTimer.current)
    overlayTimer.current = setTimeout(() => setShowOverlay(false), 600)
  }

  useEffect(() => {
    return () => clearTimeout(overlayTimer.current)
  }, [])

  return (
    <div
      style={{
        flex: visible ? 1 : 0,
        position: 'relative',
        background: '#000',
        display: visible ? 'flex' : 'none',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        cursor: visible ? 'pointer' : 'default',
      }}
      onClick={handleClick}
    >
      {/* Decorative corners */}
      <div style={{
        position: 'absolute', top: '12px', left: '12px',
        width: '32px', height: '32px',
        borderTop: '3px solid var(--color-primary)',
        borderLeft: '3px solid var(--color-primary)',
        borderRadius: '4px 0 0 0',
        opacity: 0.4, pointerEvents: 'none', zIndex: 2,
      }} />
      <div style={{
        position: 'absolute', top: '12px', right: '12px',
        width: '32px', height: '32px',
        borderTop: '3px solid var(--color-primary)',
        borderRight: '3px solid var(--color-primary)',
        borderRadius: '0 4px 0 0',
        opacity: 0.4, pointerEvents: 'none', zIndex: 2,
      }} />
      <div style={{
        position: 'absolute', bottom: '12px', left: '12px',
        width: '32px', height: '32px',
        borderBottom: '3px solid var(--color-accent)',
        borderLeft: '3px solid var(--color-accent)',
        borderRadius: '0 0 0 4px',
        opacity: 0.3, pointerEvents: 'none', zIndex: 2,
      }} />
      <div style={{
        position: 'absolute', bottom: '12px', right: '12px',
        width: '32px', height: '32px',
        borderBottom: '3px solid var(--color-accent)',
        borderRight: '3px solid var(--color-accent)',
        borderRadius: '0 0 4px 0',
        opacity: 0.3, pointerEvents: 'none', zIndex: 2,
      }} />

      {/* Video Element */}
      <video
        ref={videoRef}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
        playsInline
        preload="metadata"
        controls={false}
        onClick={e => {
          e.stopPropagation()
          handleClick()
        }}
        onDoubleClick={e => {
          e.stopPropagation()
          const el = e.currentTarget
          if (document.fullscreenElement) {
            document.exitFullscreen()
          } else {
            el.requestFullscreen()
          }
        }}
      />

      {/* Play/Pause overlay indicator */}
      {showOverlay && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none', zIndex: 10,
          animation: 'fadeIn 0.15s ease',
        }}>
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: 'rgba(108, 92, 231, 0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '3px solid rgba(255,255,255,0.3)',
          }}>
            {isPlaying ? (
              <svg width="36" height="36" viewBox="0 0 24 24" fill="white">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg width="36" height="36" viewBox="0 0 24 24" fill="white">
                <polygon points="8,5 8,19 20,12"/>
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
