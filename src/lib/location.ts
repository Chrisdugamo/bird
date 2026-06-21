import type { LatLng } from "./types";

// Real device geolocation + reverse geocoding (address from coordinates).
// Requires HTTPS or localhost; the browser asks the user for permission.

export function getCurrentPosition(opts?: PositionOptions): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocalización no disponible"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000, ...opts },
    );
  });
}

const REVERSE = "https://nominatim.openstreetmap.org/reverse";

/** Turn coordinates into a human-readable label + address + country (OSM, free). */
export async function reverseGeocode(
  c: LatLng,
  signal?: AbortSignal,
): Promise<{ label: string; address: string; countryCode?: string }> {
  try {
    const params = new URLSearchParams({
      format: "jsonv2",
      lat: String(c.lat),
      lon: String(c.lng),
      "accept-language": "es",
      zoom: "18",
      addressdetails: "1",
    });
    const res = await fetch(`${REVERSE}?${params}`, { signal });
    const d = await res.json();
    const a = d.address || {};
    const street = [a.road, a.house_number].filter(Boolean).join(" ");
    const area =
      a.neighbourhood || a.suburb || a.quarter || a.city_district || a.city || a.town || "";
    const address =
      [street, area].filter(Boolean).join(", ") ||
      (d.display_name ? d.display_name.split(",").slice(0, 2).join(", ") : "Ubicación actual");
    return { label: "Tu ubicación", address, countryCode: a.country_code };
  } catch {
    return { label: "Tu ubicación", address: "Ubicación actual" };
  }
}
