import { distanceKm } from "./haversine.js";

const OSRM_ROUTE_URL = "https://router.project-osrm.org/route/v1/driving";

export async function getDrivingRoute(pickup, drop) {
  const fallback = getFallbackRoute(pickup, drop);

  if (!hasCoordinates(pickup) || !hasCoordinates(drop)) return fallback;

  try {
    const coordinates = `${pickup.lng},${pickup.lat};${drop.lng},${drop.lat}`;
    const params = new URLSearchParams({
      overview: "full",
      geometries: "geojson",
    });
    const res = await fetch(`${OSRM_ROUTE_URL}/${coordinates}?${params}`);
    if (!res.ok) throw new Error("OSRM route request failed");

    const data = await res.json();
    const route = data.routes?.[0];
    if (!route?.geometry) throw new Error("OSRM route missing geometry");

    return {
      distanceKm: route.distance / 1000,
      durationMin: Math.max(1, Math.round(route.duration / 60)),
      geometry: route.geometry,
      fallback: false,
    };
  } catch {
    return fallback;
  }
}

export function getFallbackRoute(pickup, drop) {
  const distance = distanceKm(pickup, drop);
  return {
    distanceKm: distance,
    durationMin: Math.max(8, Math.round(distance * 2.1)),
    geometry: hasCoordinates(pickup) && hasCoordinates(drop)
      ? {
          type: "LineString",
          coordinates: [
            [pickup.lng, pickup.lat],
            [drop.lng, drop.lat],
          ],
        }
      : null,
    fallback: true,
  };
}

function hasCoordinates(point) {
  return Number.isFinite(point?.lat) && Number.isFinite(point?.lng);
}
