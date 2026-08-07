import { useState, useRef, useCallback, useEffect } from 'react'
import type { VideoFile, PlayerState } from '../types'

export function useVideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<PlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    isMuted: false,
    isFullscreen: false,
    playbackRate: 1,
    currentVideo: null,
  })

  // Sync video element events
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const onTimeUpdate = () => setState(s => ({ ...s, currentTime: video.currentTime }))
    const onDurationChange = () => setState(s => ({ ...s, duration: video.duration || 0 }))
    const onPlay = () => setState(s => ({ ...s, isPlaying: true }))
    const onPause = () => setState(s => ({ ...s, isPlaying: false }))
    const onEnded = () => setState(s => ({ ...s, isPlaying: false }))
    const onVolumeChange = () => setState(s => ({
      ...s,
      volume: video.volume,
      isMuted: video.muted,
    }))

    video.addEventListener('timeupdate', onTimeUpdate)
    video.addEventListener('durationchange', onDurationChange)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    video.addEventListener('ended', onEnded)
    video.addEventListener('volumechange', onVolumeChange)

    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate)
      video.removeEventListener('durationchange', onDurationChange)
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
      video.removeEventListener('ended', onEnded)
      video.removeEventListener('volumechange', onVolumeChange)
    }
  }, [])

  const loadVideo = useCallback(async (video: VideoFile) => {
    const el = videoRef.current
    if (!el) return

    setState(s => ({ ...s, currentVideo: video, currentTime: 0, duration: 0, isPlaying: false }))

    el.pause()

    let videoUrl = video.path

    // Electron: use ffmpeg for unsupported formats
    if (window.electronAPI) {
      try {
        const result = await window.electronAPI.getVideoUrl(video.path)
        videoUrl = result.url
        console.log('[Player] Using', result.native ? 'native' : 'ffmpeg', 'for:', video.name)
      } catch (e) {
        console.error('[Player] getVideoUrl failed:', e)
      }
    }

    el.src = videoUrl
    el.load()

    el.onloadedmetadata = () => {
      setState(s => ({ ...s, duration: el.duration || 0 }))
    }

    el.oncanplay = () => {
      el.play().then(() => {
        setState(s => ({ ...s, isPlaying: true }))
      }).catch(() => {
        setState(s => ({ ...s, isPlaying: false }))
      })
      el.oncanplay = null
    }

    // Handle playback errors
    el.onerror = () => {
      console.error('[Player] Video error:', el.error)
      setState(s => ({ ...s, isPlaying: false }))
    }
  }, [])

  const togglePlay = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      el.play().catch(() => {})
    } else {
      el.pause()
    }
  }, [])

  const seek = useCallback((time: number) => {
    const el = videoRef.current
    if (!el) return
    el.currentTime = Math.max(0, Math.min(time, el.duration || 0))
  }, [])

  const setVolume = useCallback((vol: number) => {
    const el = videoRef.current
    if (!el) return
    el.volume = Math.max(0, Math.min(1, vol))
    el.muted = false
  }, [])

  const toggleMute = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    el.muted = !el.muted
  }, [])

  const setPlaybackRate = useCallback((rate: number) => {
    const el = videoRef.current
    if (!el) return
    el.playbackRate = rate
    setState(s => ({ ...s, playbackRate: rate }))
  }, [])

  const toggleFullscreen = useCallback(() => {
    const container = videoRef.current?.parentElement
    if (!container) return
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      container.requestFullscreen()
    }
  }, [])

  const stopVideo = useCallback(() => {
    const el = videoRef.current
    if (el) {
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
    setState(s => ({
      ...s,
      currentVideo: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
    }))
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return

      switch (e.key) {
        case ' ':
          e.preventDefault()
          togglePlay()
          break
        case 'f':
        case 'F':
          e.preventDefault()
          toggleFullscreen()
          break
        case 'ArrowLeft':
          e.preventDefault()
          seek((state.currentTime || 0) - 5)
          break
        case 'ArrowRight':
          e.preventDefault()
          seek((state.currentTime || 0) + 5)
          break
        case 'ArrowUp':
          e.preventDefault()
          setVolume((state.volume || 0) + 0.05)
          break
        case 'ArrowDown':
          e.preventDefault()
          setVolume((state.volume || 0) - 0.05)
          break
        case 'm':
        case 'M':
          e.preventDefault()
          toggleMute()
          break
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [togglePlay, toggleFullscreen, seek, setVolume, toggleMute, state.currentTime, state.volume])

  return {
    videoRef,
    ...state,
    loadVideo,
    stopVideo,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    setPlaybackRate,
    toggleFullscreen,
  }
}
