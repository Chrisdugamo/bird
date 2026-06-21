import { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { LatLng } from "../lib/types";
import { CITY_CENTER } from "../lib/mockData";

interface DriverDot {
  id: string;
  coords: LatLng;
  heading?: number;
}

interface Props {
  pickup?: LatLng | null;
  dropoff?: LatLng | null;
  drivers?: DriverDot[];
  route?: LatLng[] | null;
  /** a moving marker (e.g. the assigned driver en route) */
  mover?: LatLng | null;
  className?: string;
}

function pinIcon(color: string, label?: string) {
  return L.divIcon({
    className: "bird-marker",
    html: `<div style="position:relative;width:34px;height:34px;">
      <div style="position:absolute;inset:0;border-radius:50% 50% 50% 0;transform:rotate(-45deg);
        background:${color};box-shadow:0 6px 16px -4px rgba(0,0,0,.6);border:2px solid rgba(255,255,255,.85)"></div>
      ${label ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#05070a;font-weight:800;font-size:13px;font-family:Sora,sans-serif">${label}</div>` : ""}
    </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 32],
  });
}

const carIcon = L.divIcon({
  className: "bird-marker",
  html: `<div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#52edb4,#0fbf85);
    display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px -2px rgba(35,217,154,.7)">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="#05241b"><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11m-14 0h14m-14 0a2 2 0 00-2 2v3h2m14-5a2 2 0 012 2v3h-2M7 16h10M6 16v1a1 1 0 001 1h1a1 1 0 001-1v-1m6 0v1a1 1 0 001 1h1a1 1 0 001-1v-1"/></svg>
  </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

function InvalidateOnResize() {
  const map = useMap();
  useEffect(() => {
    const fix = () => map.invalidateSize();
    // run a few times right after mount to catch sheet/layout settling
    const timers = [0, 120, 400, 900].map((t) => setTimeout(fix, t));
    const ro = new ResizeObserver(fix);
    ro.observe(map.getContainer());
    window.addEventListener("resize", fix);
    return () => {
      timers.forEach(clearTimeout);
      ro.disconnect();
      window.removeEventListener("resize", fix);
    };
  }, [map]);
  return null;
}

function Recenter({ points }: { points: LatLng[] }) {
  const map = useMap();
  useEffect(() => {
    const valid = points.filter(Boolean);
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.flyTo([valid[0].lat, valid[0].lng], 14, { duration: 0.8 });
    } else {
      const bounds = L.latLngBounds(valid.map((p) => [p.lat, p.lng]));
      map.flyToBounds(bounds, { padding: [80, 80], duration: 0.9, maxZoom: 15 });
    }
  }, [JSON.stringify(points)]); // eslint-disable-line
  return null;
}

export default function MapView({
  pickup,
  dropoff,
  drivers = [],
  route,
  mover,
  className = "",
}: Props) {
  const recenterPts = useMemo(
    () => [pickup, dropoff, mover].filter(Boolean) as LatLng[],
    [pickup, dropoff, mover],
  );

  return (
    <MapContainer
      center={[CITY_CENTER.lat, CITY_CENTER.lng]}
      zoom={13}
      zoomControl={false}
      attributionControl
      className={`h-full w-full ${className}`}
      style={{ background: "#0a0e13" }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; OpenStreetMap &copy; CARTO'
      />

      {route && route.length > 1 && (
        <>
          <Polyline
            positions={route.map((p) => [p.lat, p.lng])}
            pathOptions={{ color: "#0a543f", weight: 9, opacity: 0.45 }}
          />
          <Polyline
            positions={route.map((p) => [p.lat, p.lng])}
            pathOptions={{ color: "#23d99a", weight: 4, opacity: 0.95 }}
          />
        </>
      )}

      {drivers.map((d) => (
        <Marker key={d.id} position={[d.coords.lat, d.coords.lng]} icon={carIcon} />
      ))}

      {mover && <Marker position={[mover.lat, mover.lng]} icon={carIcon} />}

      {pickup && (
        <Marker position={[pickup.lat, pickup.lng]} icon={pinIcon("#23d99a")} />
      )}
      {dropoff && (
        <Marker position={[dropoff.lat, dropoff.lng]} icon={pinIcon("#ffffff", "")} />
      )}

      {recenterPts.length > 0 && <Recenter points={recenterPts} />}
      <InvalidateOnResize />
    </MapContainer>
  );
}
