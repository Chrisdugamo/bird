// Domain types — modeled on common OSS ride-hailing schemas
// (user/captain, ride lifecycle, vehicle classes).

export type LatLng = { lat: number; lng: number };

export type VehicleClass = "bird" | "xl" | "lux";

export type RideStatus =
  | "idle"
  | "searching" // looking for a driver
  | "accepted" // driver assigned, en route to pickup
  | "arrived" // driver at pickup, waiting for OTP
  | "ongoing" // trip in progress
  | "completed"
  | "cancelled";

export interface Place {
  label: string;
  address: string;
  coords: LatLng;
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  trips: number;
  car: string;
  plate: string;
  color: string;
  vehicleClass: VehicleClass;
  coords: LatLng;
  etaMin: number;
  avatarHue: number;
  subscriptionActive: boolean;
}

export interface FareQuote {
  vehicleClass: VehicleClass;
  label: string;
  tagline: string;
  distanceKm: number;
  durationMin: number;
  total: number;
  surge: number;
  etaMin: number;
  seats: number;
}

export interface Ride {
  id: string;
  status: RideStatus;
  pickup: Place;
  dropoff: Place;
  quote: FareQuote;
  driver?: Driver;
  otp: string;
  requestedAt: number;
}
