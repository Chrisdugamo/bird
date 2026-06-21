import { create } from "zustand";
import type { Driver, FareQuote, LatLng, Place, Ride, RideStatus } from "./types";
import { computeQuotesFromMetrics } from "./fare";
import { getRoute } from "./routing";
import { nearbyPlaces } from "./nearby";
import { spawnDrivers, ME_AS_DRIVER } from "./mockData";

export const DRIVER_SUBSCRIPTION_PRICE = 130;

function otp() {
  return String(1000 + Math.floor(Math.random() * 9000));
}

interface AppState {
  // ---- passenger ----
  pickup: Place | null;
  dropoff: Place | null;
  quotes: FareQuote[];
  selectedClass: FareQuote["vehicleClass"];
  ride: Ride | null;
  nearbyDrivers: Driver[];
  routeGeometry: LatLng[] | null; // real pickup→dropoff road polyline
  routeLoading: boolean;
  myLocation: LatLng | null; // device location (search bias center)
  myCountry: string | null; // ISO country code from the device location
  suggestions: Place[]; // nearby areas suggested as destinations

  setPickup: (p: Place | null) => void;
  setDropoff: (p: Place | null) => void;
  loadRoute: () => Promise<void>;
  selectClass: (c: FareQuote["vehicleClass"]) => void;
  requestRide: () => void;
  assignDriver: (d: Driver) => void;
  setRideStatus: (s: RideStatus) => void;
  resetRide: () => void;
  refreshNearby: (center: LatLng) => void;
  setDriverCoords: (c: LatLng) => void;
  setMyLocation: (c: LatLng, country?: string | null) => void;
  loadSuggestions: (center: LatLng) => Promise<void>;

  // ---- driver ----
  driver: Driver;
  isOnline: boolean;
  subscriptionActive: boolean;
  earningsToday: number;
  tripsToday: number;
  setOnline: (v: boolean) => void;
  activateSubscription: () => void;
  addEarning: (amount: number) => void;
}

export const useApp = create<AppState>((set, get) => ({
  pickup: null,
  dropoff: null,
  quotes: [],
  selectedClass: "bird",
  ride: null,
  nearbyDrivers: spawnDrivers(),
  routeGeometry: null,
  routeLoading: false,
  myLocation: null,
  myCountry: null,
  suggestions: [],

  setPickup: (p) => {
    set({ pickup: p });
    void get().loadRoute();
  },
  setDropoff: (p) => {
    set({ dropoff: p });
    void get().loadRoute();
  },
  loadRoute: async () => {
    const { pickup, dropoff } = get();
    if (!pickup || !dropoff) {
      set({ quotes: [], routeGeometry: null, routeLoading: false });
      return;
    }
    set({ routeLoading: true });
    const r = await getRoute(pickup.coords, dropoff.coords);
    // only apply if the endpoints haven't changed since we started
    const cur = get();
    if (cur.pickup !== pickup || cur.dropoff !== dropoff) return;
    const surge = 1 + (r.distanceKm > 12 ? 0.2 : 0);
    set({
      routeGeometry: r.coords,
      routeLoading: false,
      quotes: computeQuotesFromMetrics(r.distanceKm, r.durationMin, surge),
    });
  },
  selectClass: (c) => set({ selectedClass: c }),

  requestRide: () => {
    const { pickup, dropoff, quotes, selectedClass } = get();
    const quote = quotes.find((q) => q.vehicleClass === selectedClass);
    if (!pickup || !dropoff || !quote) return;
    set({
      ride: {
        id: `ride_${Date.now()}`,
        status: "searching",
        pickup,
        dropoff,
        quote,
        otp: otp(),
        requestedAt: Date.now(),
      },
    });
  },
  assignDriver: (d) =>
    set((s) => (s.ride ? { ride: { ...s.ride, driver: d, status: "accepted" } } : {})),
  setRideStatus: (status) =>
    set((s) => (s.ride ? { ride: { ...s.ride, status } } : {})),
  resetRide: () =>
    set({ ride: null, dropoff: null, quotes: [], selectedClass: "bird", routeGeometry: null, routeLoading: false }),
  refreshNearby: (center) => set({ nearbyDrivers: spawnDrivers(center) }),
  setDriverCoords: (c) => set((s) => ({ driver: { ...s.driver, coords: c } })),
  setMyLocation: (c, country) => set({ myLocation: c, myCountry: country ?? null }),
  loadSuggestions: async (center) => {
    const places = await nearbyPlaces(center);
    if (places.length) set({ suggestions: places });
  },

  // ---- driver ----
  driver: ME_AS_DRIVER,
  isOnline: false,
  subscriptionActive: false,
  earningsToday: 0,
  tripsToday: 0,
  setOnline: (v) => set({ isOnline: v }),
  activateSubscription: () =>
    set((s) => ({
      subscriptionActive: true,
      driver: { ...s.driver, subscriptionActive: true },
    })),
  addEarning: (amount) =>
    set((s) => ({
      earningsToday: s.earningsToday + amount,
      tripsToday: s.tripsToday + 1,
    })),
}));
