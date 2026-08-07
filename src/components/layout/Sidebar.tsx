import { useState, useMemo, useEffect, useCallback } from 'react'
import type { VideoFile } from '../../types'

const isElectron = !!window.electronAPI
const FOLDER_KEY = 'manga-cinema-last-folder'

interface SidebarProps {
  open: boolean
  videos: VideoFile[]
  currentVideo: VideoFile | null
  onVideoSelect: (video: VideoFile) => void
  onFilesOpen: (videos: VideoFile[]) => void
  onRemoveVideo: (videoId: string) => void
  onRemoveRecent: (videoKey: string) => void
  onClearAll: () => void
  onClearRecent: () => void
  favorites: VideoFile[]
  recentPlayed: VideoFile[]
  onToggleFavorite: (video: VideoFile) => void
}

type TabType = 'list' | 'favorites' | 'recent'

export default function Sidebar({
  open,
  videos,
  currentVideo,
  onVideoSelect,
  onFilesOpen,
  onRemoveVideo,
  onRemoveRecent,
  onClearAll,
  onClearRecent,
  favorites,
  recentPlayed,
  onToggleFavorite,
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState<TabType>('list')
  const [searchQuery, setSearchQuery] = useState('')
  const [folderPath, setFolderPath] = useState('')
  const [scanning, setScanning] = useState(false)

  const displayVideos = useMemo(() => {
    const source = activeTab === 'favorites' ? favorites
      : activeTab === 'recent' ? recentPlayed
      : videos

    if (!searchQuery.trim()) return source
    const q = searchQuery.toLowerCase()
    return source.filter(v => v.name.toLowerCase().includes(q))
  }, [activeTab, videos, favorites, recentPlayed, searchQuery])

  // Electron: Scan a folder path
  const scanFolder = useCallback(async (path: string) => {
    if (!window.electronAPI || !path.trim()) return
    setScanning(true)
    try {
      console.log('[Renderer] Scanning:', path.trim())
      const files = await window.electronAPI.scanVideos(path.trim())
      console.log('[Renderer] Found:', files.length, 'videos')
      if (files.length > 0) {
        const vids: VideoFile[] = files.map((f, i) => ({
          id: `fs-${Date.now()}-${i}`,
          name: f.name,
          path: f.path,
          size: f.size,
        }))
        onFilesOpen(vids)
        localStorage.setItem(FOLDER_KEY, path.trim())
        localStorage.removeItem('manga-cinema-cleared') // User is scanning again, clear the flag
      } else {
        console.log('[Renderer] No videos found in:', path.trim())
      }
    } catch (e) {
      console.error('[Renderer] Scan failed:', e)
    }
    setScanning(false)
  }, [onFilesOpen])

  // Electron: Auto-load last folder on startup (only if not manually cleared)
  useEffect(() => {
    if (!isElectron) return
    const last = localStorage.getItem(FOLDER_KEY)
    const cleared = localStorage.getItem('manga-cinema-cleared')
    if (last && !cleared) {
      setFolderPath(last)
      scanFolder(last)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Electron: Browse button
  const handleBrowseFolder = async () => {
    if (!window.electronAPI) return
    const selected = await window.electronAPI.openFolder()
    if (selected) {
      setFolderPath(selected)
      scanFolder(selected)
    }
  }

  // Electron: Manual path input
  const handlePathSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    scanFolder(folderPath)
  }

  // Browser: Open folder (webkitdirectory)
  const handleBrowserFolder = () => {
    const input = document.createElement('input')
    input.type = 'file'
    // @ts-ignore
    input.webkitdirectory = true
    input.multiple = true
    input.onchange = () => {
      const files = Array.from(input.files || [])
      const videoExts = ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.flv', '.wmv', '.m4v']
      const videoFiles = files.filter(f =>
        videoExts.some(ext => f.name.toLowerCase().endsWith(ext))
      )
      const vids: VideoFile[] = videoFiles.map((f, i) => ({
        id: `folder-${Date.now()}-${i}`,
        name: f.name,
        path: URL.createObjectURL(f),
        size: f.size,
      }))
      if (vids.length > 0) onFilesOpen(vids)
    }
    input.click()
  }

  // Browser: Open files
  const handleBrowserFiles = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = true
    input.accept = 'video/*'
    input.onchange = () => {
      const files = Array.from(input.files || [])
      const vids: VideoFile[] = files.map((f, i) => ({
        id: `local-${Date.now()}-${i}`,
        name: f.name,
        path: URL.createObjectURL(f),
        size: f.size,
      }))
      onFilesOpen(vids)
    }
    input.click()
  }

  const formatSize = (bytes: number) => {
    if (bytes === 0) return ''
    const mb = bytes / (1024 * 1024)
    return mb > 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(0)} MB`
  }

  const isFavorite = (video: VideoFile) => favorites.some(f => `${f.name}-${f.size}` === `${video.name}-${video.size}`)

  return (
    <aside style={{
      width: open ? 'var(--sidebar-width)' : '0',
      minWidth: open ? 'var(--sidebar-width)' : '0',
      height: '100%',
      background: 'linear-gradient(180deg, var(--bg-dark) 0%, var(--bg-deep) 100%)',
      borderRight: open ? 'var(--border-manga)' : 'none',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width var(--transition-normal), min-width var(--transition-normal)',
      overflow: 'hidden',
      flexShrink: 0,
    }}>
      {/* Header */}
      <div style={{
        padding: 'var(--space-md)',
        borderBottom: 'var(--border-manga-light)',
        flexShrink: 0,
      }}>
        {/* ===== Electron Mode: Folder Path Input ===== */}
        {isElectron ? (
          <>
            <form onSubmit={handlePathSubmit} style={{
              display: 'flex',
              gap: 'var(--space-sm)',
              marginBottom: 'var(--space-sm)',
            }}>
              <input
                type="text"
                value={folderPath}
                onChange={e => setFolderPath(e.target.value)}
                placeholder="输入文件夹路径，如 D:\Movies"
                style={{
                  flex: 1,
                  background: 'var(--bg-deepest)',
                  border: 'var(--border-manga-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '8px 12px',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  fontFamily: 'var(--font-body)',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                className="manga-btn manga-btn--primary"
                style={{ padding: '8px 14px', fontSize: '13px', whiteSpace: 'nowrap' }}
                disabled={scanning}
              >
                {scanning ? '扫描中...' : '扫描'}
              </button>
            </form>
            <button
              className="manga-btn"
              onClick={handleBrowseFolder}
              style={{ width: '100%', fontSize: '13px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
              </svg>
              浏览文件夹...
            </button>
          </>
        ) : (
          /* ===== Browser Mode: File Pickers ===== */
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <button
              className="manga-btn manga-btn--primary"
              onClick={handleBrowserFolder}
              style={{ flex: 1, fontSize: '13px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
              </svg>
              打开文件夹
            </button>
            <button
              className="manga-btn"
              onClick={handleBrowserFiles}
              style={{ flex: 1, fontSize: '13px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
              </svg>
              选择文件
            </button>
          </div>
        )}

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: '2px', background: 'var(--bg-deepest)',
          borderRadius: 'var(--radius-md)', padding: '3px', marginTop: 'var(--space-md)',
        }}>
          {([
            { key: 'list', label: '播放列表', icon: 'M4 6h16M4 12h16M4 18h10' },
            { key: 'favorites', label: '收藏', icon: 'M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z' },
            { key: 'recent', label: '最近', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
          ] as const).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1, padding: '8px 4px',
                background: activeTab === tab.key ? 'var(--color-primary)' : 'transparent',
                border: 'none', borderRadius: 'var(--radius-sm)',
                color: activeTab === tab.key ? 'white' : 'var(--text-muted)',
                fontSize: '12px', fontWeight: 600, cursor: 'pointer',
                transition: 'var(--transition-fast)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={tab.icon}/>
              </svg>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: 'var(--space-sm) var(--space-md)', flexShrink: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 'var(--space-sm)',
          background: 'var(--bg-deepest)', border: 'var(--border-manga-light)',
          borderRadius: 'var(--radius-md)', padding: '6px 12px',
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text" placeholder="搜索视频..."
            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font-body)',
            }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px', display: 'flex' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Video List */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: 'var(--space-sm)' }}>
        {displayVideos.length === 0 ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            height: '200px', color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center',
            padding: 'var(--space-lg)',
          }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" style={{ marginBottom: 'var(--space-md)', opacity: 0.5 }}>
              <rect x="2" y="2" width="20" height="20" rx="3"/><polygon points="10,8 10,16 16,12"/>
            </svg>
            {isElectron ? '输入文件夹路径或点击浏览' : '打开文件夹或选择视频文件'}
          </div>
        ) : (
          displayVideos.map((video, idx) => {
            const isActive = currentVideo?.id === video.id
            return (
              <div
                key={video.id}
                onClick={() => onVideoSelect(video)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 'var(--space-sm)',
                  padding: '10px 12px', marginBottom: '4px',
                  background: isActive
                    ? 'linear-gradient(135deg, rgba(108,92,231,0.2), rgba(253,121,168,0.1))'
                    : 'transparent',
                  border: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
                  borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  transition: 'var(--transition-fast)',
                  animation: `slideInLeft ${0.15 + idx * 0.03}s ease`,
                }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)' }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                {/* Thumbnail */}
                <div style={{
                  width: '64px', height: '40px', borderRadius: 'var(--radius-sm)',
                  background: isActive
                    ? 'linear-gradient(135deg, var(--color-primary), var(--color-accent))'
                    : 'linear-gradient(135deg, var(--bg-light), var(--bg-card))',
                  border: 'var(--border-manga-light)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, position: 'relative', overflow: 'hidden',
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={isActive ? 'white' : 'var(--text-muted)'} opacity={isActive ? 1 : 0.5}>
                    <polygon points="8,5 8,19 20,12"/>
                  </svg>
                  {isActive && (
                    <div style={{
                      position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px',
                      background: 'linear-gradient(90deg, var(--color-secondary), var(--color-accent))',
                    }} />
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '13px', fontWeight: isActive ? 700 : 500,
                    color: isActive ? 'var(--color-primary-light)' : 'var(--text-primary)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.3,
                  }}>
                    {video.name}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {formatSize(video.size)}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
                  <button
                    onClick={e => { e.stopPropagation(); onToggleFavorite(video) }}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
                      display: 'flex', opacity: isFavorite(video) ? 1 : 0.3, transition: 'var(--transition-fast)',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24"
                      fill={isFavorite(video) ? 'var(--color-accent)' : 'none'}
                      stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z"/>
                    </svg>
                  </button>
                  {(activeTab === 'list' || activeTab === 'recent') && (
                    <button
                      onClick={e => {
                        e.stopPropagation()
                        if (activeTab === 'list') onRemoveVideo(video.id)
                        else onRemoveRecent(`${video.name}-${video.size}`)
                      }}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: '4px',
                        display: 'flex', opacity: 0.4, transition: 'var(--transition-fast)',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                      onMouseLeave={e => (e.currentTarget.style.opacity = '0.4')}
                      title={activeTab === 'list' ? '从列表中删除' : '从记录中删除'}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                        stroke="var(--color-error)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                      >
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: 'var(--space-sm) var(--space-md)', borderTop: 'var(--border-manga-light)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0,
      }}>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          {displayVideos.length} 个视频
        </span>
        <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
          <span style={{ fontSize: '11px', color: 'var(--color-accent)' }}>♥ {favorites.length}</span>
          <span style={{ fontSize: '11px', color: 'var(--color-secondary)' }}>⏱ {recentPlayed.length}</span>
          {activeTab === 'list' && videos.length > 0 && (
            <button
              onClick={onClearAll}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '11px', color: 'var(--text-muted)',
                padding: '2px 6px', borderRadius: 'var(--radius-sm)', transition: 'var(--transition-fast)',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-error)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              清空
            </button>
          )}
          {activeTab === 'recent' && recentPlayed.length > 0 && (
            <button
              onClick={onClearRecent}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '11px', color: 'var(--text-muted)',
                padding: '2px 6px', borderRadius: 'var(--radius-sm)', transition: 'var(--transition-fast)',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-error)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              清空记录
            </button>
          )}
          {/* Clear cache button - always visible */}
          <button
            onClick={() => {
              localStorage.clear()
              onClearAll()
              setFolderPath('')
            }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '11px', color: 'var(--text-muted)',
              padding: '2px 6px', borderRadius: 'var(--radius-sm)', transition: 'var(--transition-fast)',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-error)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
            title="清除所有缓存数据"
          >
            清除缓存
          </button>
        </div>
      </div>
    </aside>
  )
}
