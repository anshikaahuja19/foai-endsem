export default function Header({ theme, toggleTheme }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-color)',
      padding: '0 24px',
      transition: 'all 0.3s',
    }}>
      <div style={{
        maxWidth: '1400px', margin: '0 auto',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '64px',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 40, height: 40, borderRadius: '12px',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px',
            boxShadow: '0 0 16px rgba(59,130,246,0.4)',
          }}>🛸</div>
          <div>
            <div style={{
              fontSize: '18px', fontWeight: 700,
              fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Mission Control</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '-2px' }}>ISS Live Dashboard</div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {[
            { label: '🛸 ISS', href: '#iss-tracker' },
            { label: '📰 News', href: '#news-dashboard' },
            { label: '📊 Charts', href: '#charts' },
          ].map(link => (
            <a
              key={link.href}
              href={link.href}
              style={{
                padding: '6px 14px', borderRadius: '8px',
                color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 500,
                textDecoration: 'none', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.target.style.background = 'var(--bg-glass-light)'; e.target.style.color = 'var(--text-primary)'; }}
              onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--text-secondary)'; }}
            >{link.label}</a>
          ))}
        </nav>

        {/* Theme toggle */}
        <button
          id="theme-toggle"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          style={{
            width: 44, height: 44, borderRadius: '12px', border: '1px solid var(--border-color)',
            background: 'var(--bg-glass-light)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px', transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
