import type { LatLng, Place } from "./types";
import { CITY_CENTER } from "./mockData";
import { haversineKm } from "./fare";

// Real address search via OpenStreetMap Nominatim (free, no API key).
// Biased toward the city center; debounce queries in the UI to respect usage.

const ENDPOINT = "https://nominatim.openstreetmap.org/search";

function toPlace(r: any): Place {
  const parts = (r.display_name as string).split(",").map((s) => s.trim());
  const label = r.name && r.name.length ? r.name : parts[0];
  const address = parts.slice(0, 3).join(", ");
  return {
    label,
    address,
    coords: { lat: parseFloat(r.lat), lng: parseFloat(r.lon) },
  };
}

export interface SearchOptions {
  center?: LatLng; // bias results near here (defaults to a generic center)
  countryCode?: string | null; // restrict to this country (ISO code), e.g. "cr"
}

export async function searchPlaces(
  query: string,
  signal?: AbortSignal,
  opts: SearchOptions = {},
): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 3) return [];
  const center = opts.center ?? CITY_CENTER;
  // viewbox biases results toward where the user is (nearest first)
  const d = 0.6;
  const viewbox = [center.lng - d, center.lat + d, center.lng + d, center.lat - d].join(",");
  const params = new URLSearchParams({
    format: "jsonv2",
    q,
    limit: "12",
    addressdetails: "1",
    "accept-language": "es",
    viewbox,
    bounded: "0",
  });
  // keep results in the user's country when we know it
  if (opts.countryCode) params.set("countrycodes", opts.countryCode.toLowerCase());
  const res = await fetch(`${ENDPOINT}?${params}`, { signal });
  if (!res.ok) throw new Error("geocode failed");
  const data = (await res.json()) as any[];
  const places = data.map(toPlace);
  // order by real distance to the user, nearest first
  return places
    .sort((a, b) => haversineKm(center, a.coords) - haversineKm(center, b.coords))
    .slice(0, 6);
}
