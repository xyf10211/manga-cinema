import { useState, useCallback, useEffect } from 'react'
import type { VideoFile, Playlist } from '../types'

const STORAGE_KEY = 'manga-cinema-data'
const VIDEOS_KEY = 'manga-cinema-videos'

const isElectron = !!window.electronAPI

interface StoredData {
  playlists: Playlist[]
  favorites: VideoFile[]
  recentPlayed: VideoFile[]
}

function loadData(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      // Browser mode: clear recentPlayed on load (blob URLs are temporary)
      if (!isElectron) {
        data.recentPlayed = []
      }
      return data
    }
  } catch {}
  return { playlists: [], favorites: [], recentPlayed: [] }
}

function saveData(data: StoredData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {}
}

function loadVideos(): VideoFile[] {
  // Only restore videos in Electron mode (real file paths)
  if (!isElectron) return []
  try {
    const raw = localStorage.getItem(VIDEOS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return []
}

function saveVideos(videos: VideoFile[]) {
  try {
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos))
  } catch {}
}

export function usePlaylist() {
  const [data, setData] = useState<StoredData>(loadData)
  const [currentVideos, setCurrentVideos] = useState<VideoFile[]>(loadVideos)

  // Persist data changes
  useEffect(() => {
    saveData(data)
  }, [data])

  // Persist video list changes (Electron only)
  useEffect(() => {
    if (isElectron) {
      saveVideos(currentVideos)
    }
  }, [currentVideos])

  // Electron: Verify files still exist on startup
  useEffect(() => {
    if (!isElectron || currentVideos.length === 0) return

    const verifyFiles = async () => {
      const valid: VideoFile[] = []
      for (const v of currentVideos) {
        try {
          const exists = await window.electronAPI.fileExists(v.path)
          if (exists) valid.push(v)
        } catch {}
      }
      if (valid.length !== currentVideos.length) {
        setCurrentVideos(valid)
      }
    }
    verifyFiles()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const addVideos = useCallback((videos: VideoFile[]) => {
    setCurrentVideos(prev => {
      const existingKeys = new Set(prev.map(v => `${v.name}-${v.size}`))
      const newVideos = videos.filter(v => !existingKeys.has(`${v.name}-${v.size}`))
      return [...prev, ...newVideos]
    })
  }, [])

  const removeVideo = useCallback((videoId: string) => {
    setCurrentVideos(prev => prev.filter(v => v.id !== videoId))
  }, [])

  const removeFromRecent = useCallback((videoKey: string) => {
    setData(prev => ({
      ...prev,
      recentPlayed: prev.recentPlayed.filter(v => `${v.name}-${v.size}` !== videoKey)
    }))
  }, [])

  const clearAll = useCallback(() => {
    setCurrentVideos([])
  }, [])

  const clearRecent = useCallback(() => {
    setData(prev => ({ ...prev, recentPlayed: [] }))
  }, [])

  const addToRecent = useCallback((video: VideoFile) => {
    setData(prev => {
      const filtered = prev.recentPlayed.filter(v => `${v.name}-${v.size}` !== `${video.name}-${video.size}`)
      const updated = [{ ...video, lastPlayed: new Date().toISOString() }, ...filtered].slice(0, 50)
      return { ...prev, recentPlayed: updated }
    })
  }, [])

  const toggleFavorite = useCallback((video: VideoFile) => {
    setData(prev => {
      const exists = prev.favorites.some(f => `${f.name}-${f.size}` === `${video.name}-${video.size}`)
      const updated = exists
        ? prev.favorites.filter(f => `${f.name}-${f.size}` !== `${video.name}-${video.size}`)
        : [...prev.favorites, video]
      return { ...prev, favorites: updated }
    })
  }, [])

  const createPlaylist = useCallback((name: string) => {
    const playlist: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      videos: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setData(prev => ({ ...prev, playlists: [...prev.playlists, playlist] }))
    return playlist
  }, [])

  const deletePlaylist = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      playlists: prev.playlists.filter(p => p.id !== id),
    }))
  }, [])

  return {
    currentVideos,
    favorites: data.favorites,
    recentPlayed: data.recentPlayed,
    playlists: data.playlists,
    addVideos,
    removeVideo,
    removeFromRecent,
    clearAll,
    clearRecent,
    addToRecent,
    toggleFavorite,
    createPlaylist,
    deletePlaylist,
  }
}
