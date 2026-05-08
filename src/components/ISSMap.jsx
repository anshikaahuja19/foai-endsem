import { useEffect, useRef } from 'react';
import L from 'leaflet';

// Custom ISS icon
const issIcon = L.divIcon({
  html: `
    <div style="
      width: 40px; height: 40px;
      display: flex; align-items: center; justify-content: center;
      position: relative;
    ">
      <div style="
        position: absolute;
        width: 40px; height: 40px;
        border-radius: 50%;
        border: 2px solid rgba(59,130,246,0.5);
        animation: ping 1.5s ease-in-out infinite;
      "></div>
      <div style="font-size: 24px; filter: drop-shadow(0 0 8px #3b82f6);">🛸</div>
    </div>
    <style>
      @keyframes ping {
        0% { transform: scale(1); opacity: 1; }
        100% { transform: scale(2.5); opacity: 0; }
      }
    </style>
  `,
  className: '',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -25],
});

export default function ISSMap({ position, positions }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const polylineRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [0, 0],
      zoom: 2,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !position) return;

    const { lat, lon } = position;
    if (isNaN(lat) || isNaN(lon)) return;
    const latlng = [lat, lon];

    if (markerRef.current) {
      markerRef.current.setLatLng(latlng);
    } else {
      markerRef.current = L.marker(latlng, { icon: issIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: Inter, sans-serif; color: #0f172a; padding: 4px;">
            <strong>🛸 ISS Live Position</strong><br/>
            <span>Lat: ${lat.toFixed(4)}°</span><br/>
            <span>Lon: ${lon.toFixed(4)}°</span>
          </div>
        `);
    }

    if (positions.length > 1) {
      const latlngs = positions.map(p => [p.lat, p.lon]);
      if (polylineRef.current) {
        polylineRef.current.setLatLngs(latlngs);
      } else {
        polylineRef.current = L.polyline(latlngs, {
          color: '#3b82f6',
          weight: 3,
          opacity: 0.8,
          dashArray: '8, 4',
        }).addTo(map);
      }
    }

    map.setView(latlng, map.getZoom(), { animate: true });
  }, [position, positions]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: '12px' }} />
      {!position && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(7,11,20,0.8)', borderRadius: '12px',
          color: '#60a5fa', fontSize: '14px', gap: '8px'
        }}>
          <span className="animate-spin" style={{ fontSize: '20px' }}>⟳</span>
          Loading ISS position...
        </div>
      )}
    </div>
  );
}
