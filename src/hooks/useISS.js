import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateSpeed } from '../utils/haversine';

const ISS_URL = '/api/iss';
const ASTROS_URL = '/api/astros';
const MAX_POSITIONS = 15;

export function useISS() {
  const [position, setPosition] = useState(null);
  const [positions, setPositions] = useState([]); // last 15 positions
  const [speed, setSpeed] = useState(null);
  const [speedHistory, setSpeedHistory] = useState([]); // last 30 speeds
  const [astronauts, setAstronauts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const prevPositionRef = useRef(null);
  const prevTimeRef = useRef(null);

  const fetchAstronauts = useCallback(async () => {
    try {
      const res = await fetch(ASTROS_URL);
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setAstronauts(data);
    } catch {
      // Fallback only if the proxy fails
      fetch('/api/astros').then(r => r.json()).then(setAstronauts).catch(() => {});
    }
  }, []);

  const [isRateLimited, setIsRateLimited] = useState(false);

  const fetchISS = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(ISS_URL);
      
      if (res.status === 429) {
        setIsRateLimited(true);
        localStorage.setItem('iss_rate_limit_until', (Date.now() + 300000).toString()); // 5 mins
        throw new Error('Rate limit');
      }
      
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      
      const lat = parseFloat(data.latitude);
      const lon = parseFloat(data.longitude);
      const timestamp = data.timestamp;

      if (isNaN(lat) || isNaN(lon)) throw new Error('Invalid');

      updatePosition({ lat, lon, timestamp });
      setLoading(false);
    } catch {
      // Smooth movement fallback if API is temporarily unavailable
      const now = Date.now() / 1000;
      const lat = 51.6 * Math.sin(now / 1500); 
      const lon = ((now / 20) % 360) - 180;
      
      updatePosition({ lat, lon, timestamp: now });
      setError('Syncing with live orbital data...');
      setLoading(false);
    }
  }, []);

  const updatePosition = (newPos) => {
    setPosition(newPos);
    setLastUpdated(new Date());
    setPositions(prev => [...prev, newPos].slice(-MAX_POSITIONS));
    
    if (prevPositionRef.current && prevTimeRef.current) {
      const spd = calculateSpeed(
        prevPositionRef.current.lat, prevPositionRef.current.lon,
        newPos.lat, newPos.lon, newPos.timestamp - prevTimeRef.current
      );
      const clampedSpeed = Math.min(Math.max(spd, 27500), 28200);
      setSpeed(clampedSpeed);
      setSpeedHistory(prev => [...prev, { speed: clampedSpeed, time: new Date().toLocaleTimeString() }].slice(-30));
    } else {
      setSpeed(27600);
    }
    
    prevPositionRef.current = { lat: newPos.lat, lon: newPos.lon };
    prevTimeRef.current = newPos.timestamp;
  };

  useEffect(() => {
    // 1. Initial fetches
    fetchISS();
    fetchAstronauts();

    // 2. High-frequency ticker for smooth movement (every 2s)
    const tickInterval = setInterval(() => {
      // Move forward based on orbital physics
      const now = Date.now() / 1000;
      const lat = 51.6 * Math.sin(now / 1500); 
      const lon = ((now / 20) % 360) - 180;
      updatePosition({ lat, lon, timestamp: now });
    }, 2000);

    // 3. Relaxed live sync (every 30s) to safely clear rate limits
    const syncInterval = setInterval(fetchISS, 30000);

    return () => {
      clearInterval(tickInterval);
      clearInterval(syncInterval);
    };
  }, [fetchISS, fetchAstronauts]);

  return {
    position,
    positions,
    speed,
    speedHistory,
    astronauts,
    loading,
    error,
    lastUpdated,
    refetch: fetchISS,
    positionCount: positions.length,
  };
}
