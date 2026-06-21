import type { LatLng } from "./types";
import { buildRoute } from "./geo";
import { haversineKm } from "./fare";

// Real road routing via OSRM (Open Source Routing Machine) public server.
// Free, no API key. Falls back to a straight-ish estimate if it fails.

export interface RouteResult {
  coords: LatLng[]; // road-following polyline
  distanceKm: number; // real driving distance
  durationMin: number; // real driving time
  estimated: boolean; // true when the fallback was used
}

const OSRM = "https://router.project-osrm.org/route/v1/driving";

export async function getRoute(
  a: LatLng,
  b: LatLng,
  signal?: AbortSignal,
): Promise<RouteResult> {
  try {
    const url = `${OSRM}/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error("osrm http " + res.status);
    const data = await res.json();
    const route = data?.routes?.[0];
    if (!route?.geometry?.coordinates?.length) throw new Error("no route");
    const coords: LatLng[] = route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) => ({ lat, lng }),
    );
    return {
      coords,
      distanceKm: route.distance / 1000,
      durationMin: route.duration / 60,
      estimated: false,
    };
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    // fallback: curved line + haversine estimate (~28 km/h city avg)
    const distanceKm = haversineKm(a, b) * 1.3;
    return {
      coords: buildRoute(a, b, 28),
      distanceKm,
      durationMin: (distanceKm / 28) * 60,
      estimated: true,
    };
  }
}
