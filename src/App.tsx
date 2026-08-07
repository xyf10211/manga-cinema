import { useState, useCallback, useEffect } from 'react'
import TopNav from './components/layout/TopNav'
import Sidebar from './components/layout/Sidebar'
import VideoCanvas from './components/player/VideoCanvas'
import PlayerControls from './components/player/PlayerControls'
import WelcomeScreen from './components/common/WelcomeScreen'
import { useVideoPlayer } from './hooks/useVideoPlayer'
import { usePlaylist } from './hooks/usePlaylist'
import type { VideoFile } from './types'

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const player = useVideoPlayer()
  const playlist = usePlaylist()

  // Listen for files opened via "Open with" or drag-and-drop
  useEffect(() => {
    if (!window.electronAPI?.onOpenFile) return
    window.electronAPI.onOpenFile((filePath: string) => {
      console.log('[App] Received file from system:', filePath)
      const fileName = filePath.split(/[/\\]/).pop() || 'Unknown'
      const video: VideoFile = {
        id: `open-${Date.now()}`,
        name: fileName,
        path: filePath,
        size: 0,
      }
      playlist.addVideos([video])
      player.loadVideo(video)
      playlist.addToRecent(video)
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleVideoSelect = useCallback((video: VideoFile) => {
    player.loadVideo(video)
    playlist.addToRecent(video)
  }, [player, playlist])

  const handleFilesOpen = useCallback((videos: VideoFile[]) => {
    playlist.addVideos(videos)
    if (videos.length > 0 && !player.currentVideo) {
      handleVideoSelect(videos[0])
    }
  }, [playlist, player, handleVideoSelect])

  const handleRemoveVideo = useCallback((videoId: string) => {
    if (player.currentVideo?.id === videoId) {
      player.stopVideo()
    }
    playlist.removeVideo(videoId)
  }, [player, playlist])

  const handleClearAll = useCallback(() => {
    player.stopVideo()
    playlist.clearAll()
    localStorage.setItem('manga-cinema-cleared', '1')
  }, [player, playlist])

  const handleNext = useCallback(() => {
    const current = player.currentVideo
    if (!current) return
    const videos = playlist.currentVideos
    const idx = videos.findIndex(v => v.id === current.id)
    if (idx < videos.length - 1) {
      handleVideoSelect(videos[idx + 1])
    }
  }, [player, playlist, handleVideoSelect])

  const handlePrev = useCallback(() => {
    const current = player.currentVideo
    if (!current) return
    const videos = playlist.currentVideos
    const idx = videos.findIndex(v => v.id === current.id)
    if (idx > 0) {
      handleVideoSelect(videos[idx - 1])
    }
  }, [player, playlist, handleVideoSelect])

  const hasVideo = player.currentVideo !== null

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: 'var(--bg-deepest)',
      overflow: 'hidden'
    }}>
      <TopNav
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />

      <div style={{
        display: 'flex',
        flex: 1,
        overflow: 'hidden',
        position: 'relative'
      }}>
        <Sidebar
          open={sidebarOpen}
          videos={playlist.currentVideos}
          currentVideo={player.currentVideo}
          onVideoSelect={handleVideoSelect}
          onFilesOpen={handleFilesOpen}
          onRemoveVideo={handleRemoveVideo}
          onRemoveRecent={playlist.removeFromRecent}
          onClearAll={handleClearAll}
          onClearRecent={playlist.clearRecent}
          favorites={playlist.favorites}
          recentPlayed={playlist.recentPlayed}
          onToggleFavorite={playlist.toggleFavorite}
        />

        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* VideoCanvas is ALWAYS rendered so videoRef stays alive */}
          <VideoCanvas
            videoRef={player.videoRef}
            isPlaying={player.isPlaying}
            onTogglePlay={player.togglePlay}
            visible={hasVideo}
          />

          {/* Welcome screen overlays when no video is loaded */}
          {!hasVideo && (
            <WelcomeScreen onFilesOpen={handleFilesOpen} />
          )}

          {/* Controls bar only when video is loaded */}
          {hasVideo && (
            <PlayerControls
              isPlaying={player.isPlaying}
              currentTime={player.currentTime}
              duration={player.duration}
              volume={player.volume}
              isMuted={player.isMuted}
              playbackRate={player.playbackRate}
              onTogglePlay={player.togglePlay}
              onSeek={player.seek}
              onVolumeChange={player.setVolume}
              onToggleMute={player.toggleMute}
              onRateChange={player.setPlaybackRate}
              onNext={handleNext}
              onPrev={handlePrev}
              onToggleFullscreen={player.toggleFullscreen}
              currentVideo={player.currentVideo}
            />
          )}
        </div>
      </div>
    </div>
  )
}
