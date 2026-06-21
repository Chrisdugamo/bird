import type { LatLng, Place } from "./types";
import { haversineKm } from "./fare";

// Nearby notable areas (suburbs/towns/districts) around the user, via the
// Overpass API (OpenStreetMap, free). Used to suggest local destinations
// instead of a hardcoded list. Sorted by real distance, nearest first.

const OVERPASS = "https://overpass-api.de/api/interpreter";

export async function nearbyPlaces(center: LatLng, signal?: AbortSignal): Promise<Place[]> {
  const query = `[out:json][timeout:20];(node[place~"^(suburb|town|neighbourhood|city_district|village)$"](around:14000,${center.lat},${center.lng}););out 80;`;
  try {
    const res = await fetch(OVERPASS, {
      method: "POST",
      body: "data=" + encodeURIComponent(query),
      signal,
    });
    if (!res.ok) throw new Error("overpass " + res.status);
    const data = await res.json();
    const seen = new Set<string>();
    return (data.elements || [])
      .filter((e: any) => e.tags?.name && typeof e.lat === "number" && typeof e.lon === "number")
      .map((e: any) => {
        const coords = { lat: e.lat, lng: e.lon };
        return { name: e.tags.name as string, coords, dist: haversineKm(center, coords) };
      })
      .sort((a: any, b: any) => a.dist - b.dist)
      .filter((p: any) => {
        const k = p.name.toLowerCase();
        if (seen.has(k) || p.dist < 0.4) return false; // skip dup / your exact spot
        seen.add(k);
        return true;
      })
      .slice(0, 6)
      .map((p: any): Place => ({
        label: p.name,
        address: `${p.dist.toFixed(1)} km de ti`,
        coords: p.coords,
      }));
  } catch {
    return [];
  }
}
