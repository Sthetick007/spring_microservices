import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowDown, MapPin } from "lucide-react";
import { useEffect, useRef } from "react";

const DEFAULT_CENTER = [77.209, 28.6139];
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const ROUTE_SOURCE = "active-route";
const ROUTE_BASE_LAYER = "active-route-base";

export default function MapCanvas({
  pickup,
  drop,
  pickupCoords,
  dropCoords,
  driverCoords,
  routeGeometry,
  status = "idle",
  driver = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const dropMarkerRef = useRef(null);
  const driverMarkerRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: DEFAULT_CENTER,
      zoom: 10,
      attributionControl: false,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
    mapRef.current = map;

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;

    const updateMap = () => {
      pickupMarkerRef.current = syncMarker(map, pickupMarkerRef.current, pickupCoords, "pickup");
      dropMarkerRef.current = syncMarker(map, dropMarkerRef.current, dropCoords, "drop");
      driverMarkerRef.current = syncMarker(map, driverMarkerRef.current, driverCoords, "driver");
      const visibleRoute = routeGeometry || straightLineGeometry(pickupCoords, dropCoords);
      syncRoute(map, visibleRoute);
      drawRouteOnce(map, animationRef, Boolean(visibleRoute));
      fitVisibleRoute(map, { pickupCoords, dropCoords, routeGeometry: visibleRoute });
    };

    if (map.loaded()) updateMap();
    else map.once("load", updateMap);

    return () => {
      if (!map.loaded()) map.off("load", updateMap);
    };
  }, [pickupCoords, dropCoords, driverCoords, routeGeometry]);

  return (
    <div className="relative min-h-[520px] overflow-hidden rounded-[32px] border border-stone-300 bg-stone-100 shadow-[0_24px_80px_rgba(23,33,31,0.16)]">
      <div ref={containerRef} className="absolute inset-0" />
      <RouteBubble pickup={pickup} drop={drop} />
      {status === "searching" ? (
        <div className="absolute inset-0 flex items-center justify-center bg-[#17211f]/20 backdrop-blur-[1px]">
          <div className="rounded-[28px] bg-white px-8 py-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-stone-200 border-t-[#ff7d66]" />
            <p className="font-display text-2xl text-[#17211f]">Calculating route</p>
            <p className="mt-1 text-sm font-semibold text-stone-500">Getting road distance and live fares</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RouteBubble({ pickup, drop }) {
  return (
    <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 mx-auto max-w-3xl rounded-2xl bg-white/90 px-4 py-3 shadow-xl backdrop-blur-sm">
      <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 gap-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-stone-400">Source</p>
            <p className="truncate text-sm font-bold text-[#17211f]">{pickup || "Select pickup"}</p>
          </div>
        </div>
        <div className="hidden items-center gap-2 text-stone-300 md:flex">
          <div className="h-px w-10 bg-stone-200" />
          <ArrowDown className="h-4 w-4 -rotate-90" />
          <div className="h-px w-10 bg-stone-200" />
        </div>
        <div className="flex min-w-0 gap-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#ff6f55]">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.14em] text-stone-400">Destination</p>
            <p className="truncate text-sm font-bold text-[#17211f]">{drop || "Select destination"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function syncMarker(map, marker, coords, tone) {
  if (!hasCoordinates(coords)) {
    marker?.remove();
    return null;
  }

  if (marker) {
    marker.setLngLat([coords.lng, coords.lat]);
    return marker;
  }

  return new maplibregl.Marker({ element: markerElement(tone), anchor: tone === "driver" ? "center" : "bottom" })
    .setLngLat([coords.lng, coords.lat])
    .addTo(map);
}

function markerElement(tone) {
  const element = document.createElement("div");
  element.className = `map-marker map-marker-${tone}`;
  element.innerHTML = tone === "driver" ? "🚕" : pinIcon();
  return element;
}

function syncRoute(map, geometry) {
  const source = map.getSource(ROUTE_SOURCE);
  const data = {
    type: "FeatureCollection",
    features: geometry ? [{ type: "Feature", properties: {}, geometry }] : [],
  };

  if (source) {
    source.setData(data);
    return;
  }

  map.addSource(ROUTE_SOURCE, { type: "geojson", lineMetrics: true, data });
  map.addLayer({
    id: ROUTE_BASE_LAYER,
    type: "line",
    source: ROUTE_SOURCE,
    layout: {
      "line-cap": "round",
      "line-join": "round",
    },
    paint: {
      "line-color": "#17211f",
      "line-width": 7,
      "line-opacity": 0.78,
    },
  });
}

function drawRouteOnce(map, animationRef, active) {
  if (animationRef.current) {
    cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
  }

  if (!active || !map.getLayer(ROUTE_BASE_LAYER)) return;

  const duration = 850;
  const startedAt = performance.now();
  const render = (time) => {
    if (!map.getLayer(ROUTE_BASE_LAYER)) return;
    const progress = Math.min(1, (time - startedAt) / duration);

    map.setPaintProperty(ROUTE_BASE_LAYER, "line-opacity", 0.92);
    map.setPaintProperty(ROUTE_BASE_LAYER, "line-gradient", [
      "interpolate",
      ["linear"],
      ["line-progress"],
      0,
      "#17211f",
      progress,
      "#17211f",
      Math.min(1, progress + 0.001),
      "rgba(23,33,31,0)",
      1,
      "rgba(23,33,31,0)",
    ]);

    if (progress < 1) {
      animationRef.current = requestAnimationFrame(render);
      return;
    }

    map.setPaintProperty(ROUTE_BASE_LAYER, "line-gradient", [
        "interpolate",
        ["linear"],
        ["line-progress"],
        0,
        "#17211f",
        1,
        "#17211f",
    ]);
    animationRef.current = null;
  };

  animationRef.current = requestAnimationFrame(render);
}

function fitVisibleRoute(map, { pickupCoords, dropCoords, routeGeometry }) {
  const bounds = new maplibregl.LngLatBounds();
  const points = [
    pointToLngLat(pickupCoords),
    pointToLngLat(dropCoords),
    ...(routeGeometry?.coordinates || []),
  ].filter(Boolean);

  if (!points.length) {
    map.easeTo({ center: DEFAULT_CENTER, zoom: 10, duration: 600 });
    return;
  }

  points.forEach((point) => bounds.extend(point));
  if (points.length === 1) {
    map.easeTo({ center: points[0], zoom: 13, duration: 600 });
    return;
  }

  map.fitBounds(bounds, {
    padding: { top: 80, right: 70, bottom: 95, left: 70 },
    maxZoom: 15.5,
    duration: 900,
  });
}

function pointToLngLat(point) {
  return hasCoordinates(point) ? [point.lng, point.lat] : null;
}

function hasCoordinates(point) {
  return Number.isFinite(point?.lat) && Number.isFinite(point?.lng);
}

function straightLineGeometry(pickupCoords, dropCoords) {
  if (!hasCoordinates(pickupCoords) || !hasCoordinates(dropCoords)) return null;
  return {
    type: "LineString",
    coordinates: [
      [pickupCoords.lng, pickupCoords.lat],
      [dropCoords.lng, dropCoords.lat],
    ],
  };
}

function pinIcon() {
  return `<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path fill="currentColor" d="M12 2.25A7.25 7.25 0 0 0 4.75 9.5c0 5.1 6.32 11.55 6.59 11.82a.93.93 0 0 0 1.32 0c.27-.27 6.59-6.72 6.59-11.82A7.25 7.25 0 0 0 12 2.25Zm0 9.95a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z"/></svg>`;
}
