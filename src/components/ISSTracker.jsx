import { formatCoord } from '../utils/haversine';
import { Users, User, Rocket, RefreshCw, Globe, MapPin, Zap, Info } from 'lucide-react';
import ISSMap from './ISSMap';

function StatCard({ icon, label, value, subtext, color = '#3b82f6' }) {
  return (
    <div className="card" style={{ padding: '20px', flex: 1, minWidth: '180px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{
          width: 44, height: 44, borderRadius: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px',
          background: `${color}22`,
          border: `1px solid ${color}44`,
        }}>
          {icon}
        </div>
        <span className="badge badge-blue" style={{ fontSize: '10px' }}>LIVE</span>
      </div>
      <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
        {value}
      </div>
      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</div>
      {subtext && <div style={{ fontSize: '11px', color: color, marginTop: '6px', fontWeight: 500 }}>{subtext}</div>}
    </div>
  );
}

function AstronautCard({ astronauts }) {
  if (!astronauts) return (
    <div className="card" style={{ padding: '20px' }}>
      <div className="skeleton" style={{ height: '200px' }} />
    </div>
  );

  const issAstronauts = astronauts.people?.filter(p => p.craft === 'ISS') || astronauts.people || [];

  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <span style={{ fontSize: '24px' }}>👨‍🚀</span>
        <div>
          <h3 style={{ fontSize: '16px', fontFamily: 'var(--font-display)' }}>People in Space</h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Currently aboard the ISS</p>
        </div>
        <span className="badge badge-green" style={{ marginLeft: 'auto', fontSize: '18px', padding: '6px 14px' }}>
          {astronauts.number}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
        {issAstronauts.slice(0, 12).map((person, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '8px 12px',
            background: 'var(--bg-glass-light)',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
          }}>
            <User size={16} color={i % 2 === 0 ? 'var(--accent-blue)' : 'var(--accent-purple)'} />
            <span style={{ fontSize: '13px', fontWeight: 500, flex: 1 }}>{person.name}</span>
            <span style={{ fontSize: '11px', color: 'var(--accent-cyan)' }}>{person.craft}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ISSTracker({ issData }) {
  const { position, positions, speed, astronauts, loading, error, lastUpdated, refetch, positionCount } = issData;

  // Determine location name from lat/lon
  const getLocationName = (lat, lon) => {
    if (!lat) return '—';
    if (Math.abs(lat) > 60) return lat > 0 ? '🌍 Arctic Region' : '🌍 Antarctic Region';
    if (lon > -30 && lon < 60 && lat > -35 && lat < 37) return '🌍 Africa / Atlantic';
    if (lon > 60 && lon < 150) return '🌏 Asia / Pacific';
    if (lon < -30 && lon > -170 && lat > -60) return '🌎 Americas';
    return '🌊 Open Ocean';
  };

  return (
    <section id="iss-tracker" style={{ marginBottom: '32px', animation: 'fadeIn 0.5s ease-out' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 48, height: 48, borderRadius: '14px',
            background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '24px', boxShadow: '0 0 20px rgba(59,130,246,0.4)',
          }}>🛸</div>
          <div>
            <h2 style={{ fontSize: '22px', fontFamily: 'var(--font-display)' }}>ISS Live Tracker</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: error ? '#ef4444' : '#10b981',
                animation: 'pulse 2s ease-in-out infinite',
              }} />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {error ? 'Connection error' : lastUpdated
                  ? `Updated ${lastUpdated.toLocaleTimeString()}`
                  : 'Connecting...'}
              </span>
            </div>
          </div>
        </div>
        <button
          className="btn btn-ghost"
          onClick={refetch}
          disabled={loading}
          id="iss-refresh-btn"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div style={{
          padding: '12px 16px', borderRadius: '10px',
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          color: '#f87171', fontSize: '14px', marginBottom: '16px',
          display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          ⚠️ {error}
          <button onClick={refetch} className="btn" style={{ marginLeft: 'auto', padding: '6px 12px', fontSize: '12px', background: 'rgba(239,68,68,0.2)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' }}>
            Retry
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="card" style={{ flex: 1, minWidth: '180px', padding: '20px' }}>
              <div className="skeleton" style={{ height: '80px' }} />
            </div>
          ))
        ) : (
          <>
            <StatCard
              icon="🌐"
              label="Latitude"
              value={position ? formatCoord(position.lat, 'lat') : '—'}
              color="#3b82f6"
            />
            <StatCard
              icon="📍"
              label="Longitude"
              value={position ? formatCoord(position.lon, 'lon') : '—'}
              color="#06b6d4"
            />
            <StatCard
              icon="⚡"
              label="Orbital Speed"
              value={speed ? `${Math.round(speed).toLocaleString()} km/h` : '—'}
              color="#8b5cf6"
              subtext="≈ 7.66 km/s"
            />
            <StatCard
              icon="📡"
              label="Region"
              value={position ? getLocationName(position.lat, position.lon) : '—'}
              color="#10b981"
              subtext={`${positionCount} positions tracked`}
            />
          </>
        )}
      </div>

      {/* Map + Astronauts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(260px,1fr)', gap: '20px' }}>
        <div className="card" style={{ padding: '0', overflow: 'hidden', minHeight: '420px' }}>
          <ISSMap position={position} positions={positions} />
        </div>
        <AstronautCard astronauts={astronauts} />
      </div>
    </section>
  );
}
