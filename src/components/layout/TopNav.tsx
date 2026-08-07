import { useState } from 'react'

interface TopNavProps {
  onToggleSidebar: () => void
  sidebarOpen: boolean
}

export default function TopNav({ onToggleSidebar, sidebarOpen }: TopNavProps) {
  const [maximized, setMaximized] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dragStyle: any = { WebkitAppRegion: 'drag' }
  const noDragStyle: any = { WebkitAppRegion: 'no-drag' }

  const handleMinimize = () => window.electronAPI?.minimize()
  const handleMaximize = () => {
    window.electronAPI?.maximize()
    setMaximized(!maximized)
  }
  const handleClose = () => window.electronAPI?.close()

  return (
    <nav style={{
      height: 'var(--topnav-height)',
      background: 'linear-gradient(180deg, rgba(15,15,35,0.98), rgba(10,10,26,0.95))',
      borderBottom: 'var(--border-manga)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 var(--space-md)',
      position: 'relative',
      zIndex: 100,
      flexShrink: 0,
      ...dragStyle,
    }}>
      {/* Left: Logo + Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', ...noDragStyle }}>
        <button
          onClick={onToggleSidebar}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-sm)',
            transition: 'var(--transition-fast)',
          }}
          title={sidebarOpen ? '收起列表' : '展开列表'}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round">
            {sidebarOpen ? (
              <>
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <line x1="9" y1="3" x2="9" y2="21" />
              </>
            ) : (
              <>
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="3" y1="15" x2="21" y2="15" />
              </>
            )}
          </svg>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Logo Icon */}
          <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
            <rect x="4" y="8" width="40" height="32" rx="6" fill="var(--color-primary)" stroke="#2a2a5a" strokeWidth="2.5"/>
            <rect x="8" y="12" width="32" height="24" rx="3" fill="var(--bg-deepest)"/>
            <circle cx="24" cy="24" r="8" fill="var(--color-accent)" opacity="0.8"/>
            <polygon points="22,20 22,28 30,24" fill="white"/>
            {/* Film strip details */}
            <rect x="6" y="10" width="4" height="3" rx="1" fill="var(--color-secondary)" opacity="0.6"/>
            <rect x="6" y="16" width="4" height="3" rx="1" fill="var(--color-secondary)" opacity="0.6"/>
            <rect x="6" y="35" width="4" height="3" rx="1" fill="var(--color-secondary)" opacity="0.6"/>
            <rect x="38" y="10" width="4" height="3" rx="1" fill="var(--color-secondary)" opacity="0.6"/>
            <rect x="38" y="16" width="4" height="3" rx="1" fill="var(--color-secondary)" opacity="0.6"/>
            <rect x="38" y="35" width="4" height="3" rx="1" fill="var(--color-secondary)" opacity="0.6"/>
          </svg>
          <div>
            <h1 style={{
              fontSize: '16px',
              fontWeight: 900,
              fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-accent))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1.2,
              letterSpacing: '0.5px',
            }}>
              漫影厅
            </h1>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '1px' }}>
              MANGA CINEMA
            </span>
          </div>
        </div>
      </div>

      {/* Center: Decorative */}
      <div style={{
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
      }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            width: i === 2 ? '24px' : '8px',
            height: '3px',
            borderRadius: '2px',
            background: i === 2
              ? 'linear-gradient(90deg, var(--color-primary), var(--color-accent))'
              : 'var(--bg-light)',
            opacity: i === 2 ? 1 : 0.5,
          }} />
        ))}
      </div>

      {/* Right: Window Controls - only in Electron */}
      {window.electronAPI && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', ...noDragStyle }}>
          <WinBtn onClick={handleMinimize} color="var(--color-warning)" icon="─" />
          <WinBtn onClick={handleMaximize} color="var(--color-success)" icon={maximized ? "❐" : "□"} />
          <WinBtn onClick={handleClose} color="var(--color-error)" icon="✕" />
        </div>
      )}

      {/* Bottom glow line */}
      <div style={{
        position: 'absolute',
        bottom: -1,
        left: 0,
        right: 0,
        height: '1px',
        background: 'linear-gradient(90deg, transparent, var(--color-primary) 30%, var(--color-accent) 70%, transparent)',
        opacity: 0.4,
      }} />
    </nav>
  )
}

function WinBtn({ onClick, color, icon }: { onClick: () => void; color: string; icon: string }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '28px',
        height: '28px',
        borderRadius: 'var(--radius-full)',
        border: `2px solid ${color}`,
        background: 'transparent',
        color: color,
        fontSize: '11px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'var(--transition-fast)',
        fontWeight: 'bold',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.background = color
        ;(e.currentTarget as HTMLElement).style.color = 'var(--bg-deepest)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.background = 'transparent'
        ;(e.currentTarget as HTMLElement).style.color = color
      }}
    >
      {icon}
    </button>
  )
}
