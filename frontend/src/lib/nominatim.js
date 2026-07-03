const cache = {};
const SEARCH_URL = "https://nominatim.openstreetmap.org/search";
const REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";

export async function searchLocation(query) {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];
  const key = trimmed.toLowerCase();
  if (cache[key]) return cache[key];

  const params = new URLSearchParams({
    q: trimmed,
    format: "json",
    addressdetails: "1",
    limit: "5",
    countrycodes: "in",
  });

  const res = await fetch(`${SEARCH_URL}?${params}`, {
    headers: {
      "User-Agent": "OlaCloneDemo/1.0",
      "Accept-Language": "en-IN,en;q=0.9",
    },
  });
  const data = await res.json();
  cache[key] = data.map(normalizePlace);
  return cache[key];
}

export async function reverseGeocode(lat, lon) {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    format: "json",
  });
  const res = await fetch(`${REVERSE_URL}?${params}`, {
    headers: {
      "User-Agent": "OlaCloneDemo/1.0",
      "Accept-Language": "en-IN,en;q=0.9",
    },
  });
  const data = await res.json();
  return normalizePlace(data);
}

function normalizePlace(place) {
  return {
    display_name: place.display_name,
    lat: Number(place.lat),
    lon: Number(place.lon),
    address: place.address || {},
  };
}
