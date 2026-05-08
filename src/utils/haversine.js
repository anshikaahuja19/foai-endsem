// Haversine formula to calculate distance between two lat/lng points
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // distance in km
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

// Calculate speed in km/h given two positions and time difference in seconds
export function calculateSpeed(lat1, lon1, lat2, lon2, timeDiffSeconds) {
  if (timeDiffSeconds <= 0) return 27600; // ISS average speed fallback
  const distKm = haversineDistance(lat1, lon1, lat2, lon2);
  const hours = timeDiffSeconds / 3600;
  return distKm / hours;
}

// Format coordinates for display
export function formatCoord(value, type) {
  const abs = Math.abs(value).toFixed(4);
  if (type === 'lat') return `${abs}° ${value >= 0 ? 'N' : 'S'}`;
  return `${abs}° ${value >= 0 ? 'E' : 'W'}`;
}
