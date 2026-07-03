const EARTH_RADIUS_KM = 6371;

export function distanceKm(a, b) {
  if ([a?.lat, a?.lng, b?.lat, b?.lng].some((value) => value === undefined || value === null)) return 0;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function estimateFare(distance) {
  return Math.max(99, Math.round(65 + distance * 24));
}

function toRad(value) {
  return (value * Math.PI) / 180;
}
