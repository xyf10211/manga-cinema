import type { VideoFile } from '../../types'

interface WelcomeScreenProps {
  onFilesOpen: (videos: VideoFile[]) => void
}

export default function WelcomeScreen({ onFilesOpen }: WelcomeScreenProps) {
  const handleClick = () => {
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

  const handleFolder = async () => {
    if (!window.electronAPI) {
      const input = document.createElement('input')
      input.type = 'file'
      // @ts-ignore - webkitdirectory is a non-standard attribute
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
      return
    }
    const folderPath = await window.electronAPI.openFolder()
    if (!folderPath) return
    const files = await window.electronAPI.scanVideos(folderPath)
    const vids: VideoFile[] = files.map((f, i) => ({
      id: `file-${Date.now()}-${i}`,
      name: f.name,
      path: f.path,
      size: f.size,
    }))
    onFilesOpen(vids)
  }

  return (
    <div style={{
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, rgba(108,92,231,0.08) 0%, transparent 60%), var(--bg-deepest)',
      zIndex: 5,
      overflow: 'hidden',
    }}>
      {/* Background decorative elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: '200px',
        height: '200px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(108,92,231,0.06), transparent 70%)',
        animation: 'float 6s ease-in-out infinite',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '15%',
        right: '15%',
        width: '160px',
        height: '160px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(253,121,168,0.06), transparent 70%)',
        animation: 'float 8s ease-in-out infinite 1s',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        top: '40%',
        right: '25%',
        width: '120px',
        height: '120px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,206,201,0.05), transparent 70%)',
        animation: 'float 7s ease-in-out infinite 0.5s',
        pointerEvents: 'none',
      }} />

      {/* Main illustration */}
      <div style={{
        position: 'relative',
        marginBottom: '32px',
        animation: 'float 4s ease-in-out infinite',
      }}>
        {/* Film reel SVG */}
        <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
          {/* Outer ring */}
          <circle cx="80" cy="80" r="72" stroke="var(--color-primary)" strokeWidth="3" opacity="0.3"/>
          <circle cx="80" cy="80" r="64" stroke="var(--color-primary)" strokeWidth="2" opacity="0.2"/>

          {/* Film reel body */}
          <circle cx="80" cy="80" r="56" fill="var(--bg-card)" stroke="var(--color-primary)" strokeWidth="3"/>
          <circle cx="80" cy="80" r="18" fill="var(--bg-deepest)" stroke="var(--color-primary)" strokeWidth="2.5"/>
          <circle cx="80" cy="80" r="8" fill="var(--color-primary)" opacity="0.6"/>

          {/* Holes */}
          <circle cx="80" cy="40" r="10" fill="var(--bg-deepest)" stroke="var(--color-primary)" strokeWidth="2"/>
          <circle cx="114" cy="60" r="10" fill="var(--bg-deepest)" stroke="var(--color-primary)" strokeWidth="2"/>
          <circle cx="114" cy="100" r="10" fill="var(--bg-deepest)" stroke="var(--color-primary)" strokeWidth="2"/>
          <circle cx="80" cy="120" r="10" fill="var(--bg-deepest)" stroke="var(--color-primary)" strokeWidth="2"/>
          <circle cx="46" cy="100" r="10" fill="var(--bg-deepest)" stroke="var(--color-primary)" strokeWidth="2"/>
          <circle cx="46" cy="60" r="10" fill="var(--bg-deepest)" stroke="var(--color-primary)" strokeWidth="2"/>

          {/* Play triangle */}
          <polygon points="72,65 72,95 98,80" fill="var(--color-accent)" opacity="0.9"/>
          <polygon points="72,65 72,95 98,80" fill="none" stroke="white" strokeWidth="2" opacity="0.4"/>

          {/* Sparkles */}
          <circle cx="130" cy="30" r="3" fill="var(--color-secondary)" opacity="0.7"/>
          <circle cx="140" cy="45" r="2" fill="var(--color-accent)" opacity="0.6"/>
          <circle cx="25" cy="130" r="2.5" fill="var(--color-primary-light)" opacity="0.5"/>
        </svg>
      </div>

      {/* Title */}
      <h2 style={{
        fontSize: '28px',
        fontWeight: 900,
        fontFamily: 'var(--font-display)',
        background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-accent), var(--color-secondary))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '8px',
        letterSpacing: '2px',
      }}>
        欢迎来到漫影厅
      </h2>

      <p style={{
        fontSize: '14px',
        color: 'var(--text-muted)',
        marginBottom: '40px',
        textAlign: 'center',
        lineHeight: 1.6,
      }}>
        你的私人二次元影院<br/>
        <span style={{ fontSize: '12px', opacity: 0.7 }}>选择视频文件或打开文件夹开始观影</span>
      </p>

      {/* Action buttons */}
      <div style={{
        display: 'flex',
        gap: 'var(--space-md)',
        animation: 'slideInUp 0.5s ease 0.2s both',
      }}>
        <button
          className="manga-btn manga-btn--primary"
          onClick={handleFolder}
          style={{
            padding: '14px 28px',
            fontSize: '15px',
            fontWeight: 700,
            borderRadius: 'var(--radius-lg)',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
          </svg>
          打开文件夹
        </button>

        <button
          className="manga-btn"
          onClick={handleClick}
          style={{
            padding: '14px 28px',
            fontSize: '15px',
            fontWeight: 700,
            borderRadius: 'var(--radius-lg)',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
          </svg>
          选择视频文件
        </button>
      </div>

      {/* Supported formats */}
      <div style={{
        marginTop: '40px',
        display: 'flex',
        gap: 'var(--space-sm)',
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: '500px',
      }}>
        {window.electronAPI ? (
          // Electron: full format support via ffmpeg
          ['MP4', 'MKV', 'AVI', 'MOV', 'WEBM', 'FLV', 'RMVB', 'TS', 'WMV', 'M4V'].map((fmt, i) => (
            <span key={fmt} style={{
              padding: '4px 12px',
              background: i < 6 ? 'var(--bg-card)' : 'linear-gradient(135deg, rgba(108,92,231,0.15), rgba(0,206,201,0.1))',
              border: i < 6 ? 'var(--border-manga-light)' : '1.5px solid rgba(108,92,231,0.3)',
              borderRadius: 'var(--radius-full)',
              fontSize: '11px',
              color: i < 6 ? 'var(--text-muted)' : 'var(--color-secondary)',
              fontWeight: 600,
              letterSpacing: '1px',
              animation: `slideInUp 0.3s ease ${0.3 + i * 0.05}s both`,
            }}>
              {fmt}
            </span>
          ))
        ) : (
          // Browser: Chromium native formats only
          ['MP4', 'WebM', 'OGG'].map((fmt, i) => (
            <span key={fmt} style={{
              padding: '4px 12px',
              background: 'var(--bg-card)',
              border: 'var(--border-manga-light)',
              borderRadius: 'var(--radius-full)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              fontWeight: 600,
              letterSpacing: '1px',
              animation: `slideInUp 0.3s ease ${0.3 + i * 0.05}s both`,
            }}>
              {fmt}
            </span>
          ))
        )}
      </div>

      {/* FFmpeg note - only in Electron */}
      {window.electronAPI && (
        <p style={{
          marginTop: '12px',
          fontSize: '11px',
          color: 'var(--text-muted)',
          opacity: 0.6,
          animation: 'slideInUp 0.3s ease 0.8s both',
        }}>
          高亮格式通过 FFmpeg 解码，需系统安装 ffmpeg
        </p>
      )}

      {/* Keyboard shortcuts hint */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        display: 'flex',
        gap: 'var(--space-lg)',
        fontSize: '11px',
        color: 'var(--text-muted)',
        opacity: 0.5,
      }}>
        <span><kbd style={kbdStyle}>Space</kbd> 播放/暂停</span>
        <span><kbd style={kbdStyle}>F</kbd> 全屏</span>
        <span><kbd style={kbdStyle}>←</kbd><kbd style={kbdStyle}>→</kbd> 快进/快退</span>
      </div>
    </div>
  )
}

const kbdStyle: React.CSSProperties = {
  padding: '2px 6px',
  background: 'var(--bg-card)',
  border: '1px solid var(--bg-light)',
  borderRadius: '4px',
  fontSize: '10px',
  fontFamily: 'monospace',
  marginRight: '3px',
}
