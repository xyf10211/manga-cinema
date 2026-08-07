import { useState, useRef, useCallback } from 'react'
import type { VideoFile } from '../../types'

interface PlayerControlsProps {
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  playbackRate: number
  onTogglePlay: () => void
  onSeek: (time: number) => void
  onVolumeChange: (vol: number) => void
  onToggleMute: () => void
  onRateChange: (rate: number) => void
  onNext: () => void
  onPrev: () => void
  onToggleFullscreen: () => void
  currentVideo: VideoFile | null
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]

export default function PlayerControls({
  isPlaying, currentTime, duration, volume, isMuted, playbackRate,
  onTogglePlay, onSeek, onVolumeChange, onToggleMute, onRateChange,
  onNext, onPrev, onToggleFullscreen, currentVideo,
}: PlayerControlsProps) {
  const [showVolume, setShowVolume] = useState(false)
  const [showRate, setShowRate] = useState(false)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [hoverX, setHoverX] = useState(0)
  const progressRef = useRef<HTMLDivElement>(null)

  const formatTime = (s: number) => {
    if (!isFinite(s) || s < 0) return '00:00'
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = Math.floor(s % 60)
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
  }

  const handleProgressClick = useCallback((e: React.MouseEvent) => {
    if (!progressRef.current || !duration) return
    const rect = progressRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const pct = Math.max(0, Math.min(1, x / rect.width))
    onSeek(pct * duration)
  }, [duration, onSeek])

  const handleProgressHover = useCallback((e: React.MouseEvent) => {
    if (!progressRef.current || !duration) return
    const rect = progressRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const pct = Math.max(0, Math.min(1, x / rect.width))
    setHoverTime(pct * duration)
    setHoverX(x)
  }, [duration])

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div style={{
      height: 'var(--controls-height)',
      background: 'linear-gradient(0deg, rgba(6,6,15,0.98), rgba(10,10,26,0.9))',
      borderTop: 'var(--border-manga)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      position: 'relative',
      zIndex: 10,
    }}>
      {/* Progress Bar */}
      <div
        ref={progressRef}
        onClick={handleProgressClick}
        onMouseMove={handleProgressHover}
        style={{
          height: '6px',
          background: 'var(--bg-light)',
          cursor: 'pointer',
          position: 'relative',
          flexShrink: 0,
          transition: 'height 0.15s ease',
        }}
        onMouseEnter={e => (e.currentTarget.style.height = '10px')}
        onMouseLeave={e => {
          (e.currentTarget.style.height = '6px')
          setHoverTime(null)
        }}
      >
        {/* Buffered / Progress */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: '100%',
          width: `${progressPct}%`,
          background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
          borderRadius: '0 3px 3px 0',
          transition: 'width 0.1s linear',
        }} />

        {/* Thumb */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: `${progressPct}%`,
          transform: 'translate(-50%, -50%)',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          background: 'var(--color-accent)',
          border: '2px solid white',
          boxShadow: '0 0 8px rgba(253,121,168,0.5)',
          opacity: duration > 0 ? 1 : 0,
          transition: 'opacity 0.15s ease',
        }} />

        {/* Hover time tooltip */}
        {hoverTime !== null && (
          <div style={{
            position: 'absolute',
            top: '-32px',
            left: `${hoverX}px`,
            transform: 'translateX(-50%)',
            background: 'var(--bg-card)',
            border: 'var(--border-manga-light)',
            borderRadius: 'var(--radius-sm)',
            padding: '2px 8px',
            fontSize: '12px',
            color: 'var(--text-primary)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            fontWeight: 600,
          }}>
            {formatTime(hoverTime)}
          </div>
        )}
      </div>

      {/* Controls Row */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-md)',
        gap: 'var(--space-md)',
      }}>
        {/* Left: Now playing info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
          minWidth: 0,
          flex: '0 0 240px',
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radius-sm)',
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: 'var(--border-manga-light)',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white" opacity="0.9">
              <polygon points="8,5 8,19 20,12"/>
            </svg>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '180px',
            }}>
              {currentVideo?.name || '未选择视频'}
            </div>
            <div style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
            }}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </div>
          </div>
        </div>

        {/* Center: Playback controls */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
        }}>
          {/* Prev */}
          <ControlBtn onClick={onPrev} title="上一个">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z"/>
            </svg>
          </ControlBtn>

          {/* Play/Pause - Large */}
          <button
            onClick={onTogglePlay}
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: isPlaying
                ? 'linear-gradient(135deg, var(--color-primary), #5a4bd1)'
                : 'linear-gradient(135deg, var(--color-accent), #e84393)',
              border: '3px solid rgba(255,255,255,0.2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all var(--transition-fast)',
              color: 'white',
              boxShadow: isPlaying
                ? '0 0 20px rgba(108,92,231,0.4)'
                : '0 0 20px rgba(253,121,168,0.4)',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = 'scale(1)'
            }}
          >
            {isPlaying ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="8,5 8,19 21,12"/>
              </svg>
            )}
          </button>

          {/* Next */}
          <ControlBtn onClick={onNext} title="下一个">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 18l8.5-6L6 6v12zm10-12v12h2V6h-2z"/>
            </svg>
          </ControlBtn>
        </div>

        {/* Right: Volume, Rate, Fullscreen */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
          flex: '0 0 240px',
          justifyContent: 'flex-end',
        }}>
          {/* Volume */}
          <div
            style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
            onMouseEnter={() => setShowVolume(true)}
            onMouseLeave={() => setShowVolume(false)}
          >
            <ControlBtn onClick={onToggleMute} title={isMuted ? '取消静音' : '静音'}>
              {isMuted || volume === 0 ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor"/>
                  <line x1="23" y1="9" x2="17" y2="15"/>
                  <line x1="17" y1="9" x2="23" y2="15"/>
                </svg>
              ) : volume < 0.5 ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor"/>
                  <path d="M15.54 8.46a5 5 0 010 7.07"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor"/>
                  <path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"/>
                </svg>
              )}
            </ControlBtn>

            {/* Volume Slider Popup */}
            {showVolume && (
              <div style={{
                position: 'absolute',
                bottom: '48px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'var(--bg-card)',
                border: 'var(--border-manga)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--space-sm)',
                zIndex: 100,
                animation: 'slideInUp 0.15s ease',
              }}>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {Math.round(volume * 100)}%
                </span>
                <div style={{
                  width: '6px',
                  height: '100px',
                  background: 'var(--bg-light)',
                  borderRadius: '3px',
                  position: 'relative',
                  cursor: 'pointer',
                }}
                  onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    const y = e.clientY - rect.top
                    const pct = 1 - Math.max(0, Math.min(1, y / rect.height))
                    onVolumeChange(pct)
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: `${volume * 100}%`,
                    background: 'linear-gradient(0deg, var(--color-secondary), var(--color-primary))',
                    borderRadius: '3px',
                  }} />
                  <div style={{
                    position: 'absolute',
                    bottom: `${volume * 100}%`,
                    left: '50%',
                    transform: 'translate(-50%, 50%)',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: 'var(--color-secondary)',
                    border: '2px solid white',
                  }} />
                </div>
              </div>
            )}
          </div>

          {/* Playback Rate */}
          <div style={{ position: 'relative' }}>
            <ControlBtn onClick={() => setShowRate(!showRate)} title="倍速">
              <span style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                {playbackRate}x
              </span>
            </ControlBtn>

            {showRate && (
              <div style={{
                position: 'absolute',
                bottom: '48px',
                right: 0,
                background: 'var(--bg-card)',
                border: 'var(--border-manga)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-xs)',
                zIndex: 100,
                animation: 'slideInUp 0.15s ease',
                minWidth: '80px',
              }}>
                {RATES.map(rate => (
                  <button
                    key={rate}
                    onClick={() => { onRateChange(rate); setShowRate(false) }}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '6px 12px',
                      background: rate === playbackRate ? 'var(--color-primary)' : 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      color: rate === playbackRate ? 'white' : 'var(--text-secondary)',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'center',
                      fontFamily: 'var(--font-display)',
                      transition: 'var(--transition-fast)',
                    }}
                    onMouseEnter={e => {
                      if (rate !== playbackRate) (e.currentTarget as HTMLElement).style.background = 'var(--bg-light)'
                    }}
                    onMouseLeave={e => {
                      if (rate !== playbackRate) (e.currentTarget as HTMLElement).style.background = 'transparent'
                    }}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Fullscreen */}
          <ControlBtn onClick={onToggleFullscreen} title="全屏">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="15,3 21,3 21,9"/>
              <polyline points="9,21 3,21 3,15"/>
              <line x1="21" y1="3" x2="14" y2="10"/>
              <line x1="3" y1="21" x2="10" y2="14"/>
            </svg>
          </ControlBtn>
        </div>
      </div>

      {/* Top decorative line */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '1px',
        background: 'linear-gradient(90deg, transparent, var(--color-secondary) 30%, var(--color-primary) 70%, transparent)',
        opacity: 0.3,
      }} />
    </div>
  )
}

function ControlBtn({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title?: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: '36px',
        height: '36px',
        borderRadius: 'var(--radius-full)',
        background: 'transparent',
        border: '2px solid transparent',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-secondary)',
        transition: 'all var(--transition-fast)',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'
        ;(e.currentTarget as HTMLElement).style.background = 'var(--bg-card)'
        ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--border-manga-light)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'
        ;(e.currentTarget as HTMLElement).style.background = 'transparent'
        ;(e.currentTarget as HTMLElement).style.borderColor = 'transparent'
      }}
    >
      {children}
    </button>
  )
}
