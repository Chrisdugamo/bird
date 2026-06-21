import type { LatLng, VehicleClass, FareQuote } from "./types";

// Fare model adapted from common OSS ride-hailing logic (QuickRide / adrianhajdin-uber):
// total = base + perKm * distance + perMin * duration, scaled by a surge multiplier,
// with a minimum fare floor per vehicle class.
interface ClassConfig {
  label: string;
  tagline: string;
  base: number;
  perKm: number;
  perMin: number;
  minFare: number;
  seats: number;
  speedKmh: number; // avg speed used to estimate duration
}

export const VEHICLE_CONFIG: Record<VehicleClass, ClassConfig> = {
  bird: {
    label: "Bird",
    tagline: "Rápido y económico",
    base: 2.5,
    perKm: 0.95,
    perMin: 0.22,
    minFare: 4.0,
    seats: 4,
    speedKmh: 32,
  },
  xl: {
    label: "Bird XL",
    tagline: "Hasta 6 personas",
    base: 3.8,
    perKm: 1.35,
    perMin: 0.3,
    minFare: 6.5,
    seats: 6,
    speedKmh: 30,
  },
  lux: {
    label: "Bird Lux",
    tagline: "Premium · alta gama",
    base: 6.0,
    perKm: 2.1,
    perMin: 0.45,
    minFare: 11.0,
    seats: 4,
    speedKmh: 34,
  },
};

const R = 6371; // earth radius km

/** Haversine great-circle distance in km. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Roads aren't straight lines: bump the crow-flight distance by ~30%. */
function routedKm(a: LatLng, b: LatLng): number {
  return haversineKm(a, b) * 1.3;
}

/** Quotes from REAL route metrics (distance + duration from the router). */
export function computeQuotesFromMetrics(
  distanceKm: number,
  durationMin: number,
  surge = 1,
): FareQuote[] {
  return (Object.keys(VEHICLE_CONFIG) as VehicleClass[]).map((vc, i) => {
    const c = VEHICLE_CONFIG[vc];
    const raw =
      (c.base + c.perKm * distanceKm + c.perMin * durationMin) * surge;
    const total = Math.max(raw, c.minFare);
    return {
      vehicleClass: vc,
      label: c.label,
      tagline: c.tagline,
      distanceKm,
      durationMin,
      total,
      surge,
      etaMin: 2 + i + Math.round(distanceKm % 4),
      seats: c.seats,
    };
  });
}

/** Fallback when no router result is available: estimate from coordinates. */
export function computeQuotes(
  pickup: LatLng,
  dropoff: LatLng,
  surge = 1,
): FareQuote[] {
  const distanceKm = routedKm(pickup, dropoff);
  const durationMin = (distanceKm / 28) * 60;
  return computeQuotesFromMetrics(distanceKm, durationMin, surge);
}

export const money = (n: number) =>
  new Intl.NumberFormat("es-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);
