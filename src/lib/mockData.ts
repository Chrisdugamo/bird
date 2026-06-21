import type { Driver, Place } from "./types";

// Default city center (CDMX) — used as the map anchor for the prototype.
export const CITY_CENTER = { lat: 19.4326, lng: -99.1332 };

export const SAVED_PLACES: Place[] = [
  {
    label: "Casa",
    address: "Av. Ámsterdam 210, Condesa",
    coords: { lat: 19.4108, lng: -99.1709 },
  },
  {
    label: "Trabajo",
    address: "Torre Reforma, Paseo de la Reforma 483",
    coords: { lat: 19.4267, lng: -99.1718 },
  },
  {
    label: "Aeropuerto AICM",
    address: "Terminal 1, Benito Juárez",
    coords: { lat: 19.4361, lng: -99.0719 },
  },
  {
    label: "Antara Fashion Hall",
    address: "Av. Ejército Nacional 843, Polanco",
    coords: { lat: 19.4406, lng: -99.2047 },
  },
];

export const SUGGESTED_DESTINATIONS: Place[] = [
  {
    label: "Estadio Azteca",
    address: "Calz. de Tlalpan 3465, Coyoacán",
    coords: { lat: 19.3029, lng: -99.1505 },
  },
  {
    label: "Zócalo Capitalino",
    address: "Plaza de la Constitución, Centro",
    coords: { lat: 19.4326, lng: -99.1332 },
  },
  {
    label: "Bosque de Chapultepec",
    address: "1a Sección, Miguel Hidalgo",
    coords: { lat: 19.4204, lng: -99.1817 },
  },
];

const FIRST = ["Carlos", "Ana", "Miguel", "Lucía", "Javier", "Sofía", "Diego", "Valeria"];
const LAST = ["Hernández", "Ramírez", "Torres", "Mendoza", "Castro", "Vega", "Rivas", "Luna"];
const CARS = [
  { car: "Nissan Versa", color: "Gris Oxford" },
  { car: "Toyota Corolla", color: "Negro" },
  { car: "Mazda 3", color: "Blanco Perla" },
  { car: "Honda Civic", color: "Plata" },
  { car: "Hyundai Accent", color: "Azul Acero" },
];

function jitter(base: number, spread = 0.018) {
  return base + (Math.random() - 0.5) * spread;
}

export function spawnDrivers(center = CITY_CENTER, n = 6): Driver[] {
  return Array.from({ length: n }).map((_, i) => {
    const c = CARS[i % CARS.length];
    const fn = FIRST[i % FIRST.length];
    const ln = LAST[(i * 3) % LAST.length];
    return {
      id: `drv_${i}`,
      name: `${fn} ${ln}`,
      rating: Number((4.7 + Math.random() * 0.3).toFixed(2)),
      trips: 800 + Math.floor(Math.random() * 4200),
      car: c.car,
      color: c.color,
      plate: `${["A", "B", "C", "M", "P"][i % 5]}${100 + i}-${["VKL", "JRT", "NDS", "PLM", "ZQE"][i % 5]}`,
      vehicleClass: i % 5 === 0 ? "lux" : i % 3 === 0 ? "xl" : "bird",
      coords: { lat: jitter(center.lat), lng: jitter(center.lng) },
      etaMin: 2 + Math.floor(Math.random() * 6),
      avatarHue: Math.floor(Math.random() * 360),
      subscriptionActive: true,
    };
  });
}

// The driver "you" play as in driver mode.
export const ME_AS_DRIVER: Driver = {
  id: "me",
  name: "Tú",
  rating: 4.93,
  trips: 1284,
  car: "Mazda 3",
  color: "Blanco Perla",
  plate: "M204-BRD",
  vehicleClass: "bird",
  coords: CITY_CENTER,
  etaMin: 0,
  avatarHue: 158,
  subscriptionActive: false,
};

// Incoming ride requests shown to the driver.
export const INCOMING_REQUESTS = [
  {
    id: "req_1",
    rider: "Mariana G.",
    rating: 4.88,
    pickup: "Av. Ámsterdam 210, Condesa",
    dropoff: "Torre Reforma, Paseo de la Reforma",
    distanceKm: 3.4,
    fare: 6.8,
    etaMin: 4,
  },
  {
    id: "req_2",
    rider: "Roberto V.",
    rating: 4.71,
    pickup: "Antara Fashion Hall, Polanco",
    dropoff: "Aeropuerto AICM T1",
    distanceKm: 16.2,
    fare: 23.5,
    etaMin: 6,
  },
  {
    id: "req_3",
    rider: "Daniela R.",
    rating: 4.95,
    pickup: "Bosque de Chapultepec",
    dropoff: "Estadio Azteca",
    distanceKm: 14.8,
    fare: 21.2,
    etaMin: 5,
  },
];
