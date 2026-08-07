export interface VideoFile {
  id: string
  name: string
  path: string
  size: number
  duration?: number
  thumbnail?: string
  lastPlayed?: string
  progress?: number
}

export interface Playlist {
  id: string
  name: string
  videos: VideoFile[]
  createdAt: string
  updatedAt: string
}

export interface PlayerState {
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  isFullscreen: boolean
  playbackRate: number
  currentVideo: VideoFile | null
}

export interface AppState {
  playlists: Playlist[]
  favorites: VideoFile[]
  recentPlayed: VideoFile[]
  currentPlaylist: Playlist | null
}

declare global {
  interface Window {
    electronAPI: {
      openFolder: () => Promise<string | null>
      openFiles: () => Promise<string[] | null>
      scanVideos: (folderPath: string) => Promise<Array<{ name: string; path: string; size: number }>>
      readFileBase64: (filePath: string) => Promise<string | null>
      fileExists: (filePath: string) => Promise<boolean>
      fileStat: (filePath: string) => Promise<{ size: number; mtime: string } | null>
      ffmpegAvailable: () => Promise<boolean>
      ffmpegNeeded: (filePath: string) => Promise<boolean>
      getVideoUrl: (filePath: string) => Promise<{ url: string; native: boolean }>
      onOpenFile: (callback: (filePath: string) => void) => void
      minimize: () => void
      maximize: () => void
      close: () => void
    }
  }
}
