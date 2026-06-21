import type { Place } from "./types";
import { SAVED_PLACES } from "./mockData";

// Per-user persisted data (saved places + trip history). Keyed by user id in
// localStorage. Same swap-later philosophy as auth: a real backend would
// implement these same operations against a database.

const KEY = "bird.userdata.v1";

export interface SavedPlace extends Place {
  id: string;
  icon: "home" | "work" | "star";
}

export interface TripRecord {
  id: string;
  role: "rider" | "driver";
  date: number;
  pickup: string;
  dropoff: string;
  amount: number;
  vehicle?: string;
  counterpart?: string; // driver name (rider view) or rider name (driver view)
  distanceKm?: number;
  status: "completed" | "cancelled";
}

interface UserData {
  places: SavedPlace[];
  trips: TripRecord[];
}

type Store = Record<string, UserData>;

function load(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
function save(s: Store) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

function seedPlaces(): SavedPlace[] {
  const icons: SavedPlace["icon"][] = ["home", "work", "star", "star"];
  return SAVED_PLACES.map((p, i) => ({ ...p, id: `pl_${i}`, icon: icons[i] ?? "star" }));
}

function ensure(store: Store, userId: string): UserData {
  if (!store[userId]) store[userId] = { places: seedPlaces(), trips: [] };
  return store[userId];
}

const rid = (p: string) => p + Math.random().toString(36).slice(2, 9);

export function getSavedPlaces(userId: string): SavedPlace[] {
  const s = load();
  const data = ensure(s, userId);
  save(s);
  return data.places;
}

export function addSavedPlace(userId: string, place: Place, icon: SavedPlace["icon"] = "star"): SavedPlace[] {
  const s = load();
  const data = ensure(s, userId);
  data.places.push({ ...place, id: rid("pl_"), icon });
  save(s);
  return data.places;
}

export function removeSavedPlace(userId: string, id: string): SavedPlace[] {
  const s = load();
  const data = ensure(s, userId);
  data.places = data.places.filter((p) => p.id !== id);
  save(s);
  return data.places;
}

export function getTrips(userId: string): TripRecord[] {
  const s = load();
  const data = ensure(s, userId);
  save(s);
  return [...data.trips].sort((a, b) => b.date - a.date);
}

export function addTrip(userId: string, trip: Omit<TripRecord, "id">): TripRecord {
  const s = load();
  const data = ensure(s, userId);
  const rec: TripRecord = { ...trip, id: rid("trip_") };
  data.trips.push(rec);
  save(s);
  return rec;
}
