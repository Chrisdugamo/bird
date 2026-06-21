import type { LatLng } from "./types";

/** Build a gently-curved polyline between two points (fake but believable route). */
export function buildRoute(a: LatLng, b: LatLng, steps = 28): LatLng[] {
  // control point offset perpendicular to the a->b vector for a slight bend
  const mx = (a.lat + b.lat) / 2;
  const my = (a.lng + b.lng) / 2;
  const dx = b.lat - a.lat;
  const dy = b.lng - a.lng;
  const cx = mx - dy * 0.12;
  const cy = my + dx * 0.12;

  const out: LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = (1 - t) ** 2 * a.lat + 2 * (1 - t) * t * cx + t ** 2 * b.lat;
    const lng = (1 - t) ** 2 * a.lng + 2 * (1 - t) * t * cy + t ** 2 * b.lng;
    out.push({ lat, lng });
  }
  return out;
}

/** Position along a polyline at fraction f in [0,1]. */
export function pointAlong(route: LatLng[], f: number): LatLng {
  if (route.length === 0) return { lat: 0, lng: 0 };
  const clamped = Math.max(0, Math.min(1, f));
  const idx = clamped * (route.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.min(route.length - 1, lo + 1);
  const frac = idx - lo;
  return {
    lat: route[lo].lat + (route[hi].lat - route[lo].lat) * frac,
    lng: route[lo].lng + (route[hi].lng - route[lo].lng) * frac,
  };
}
