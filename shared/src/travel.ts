export type TravelMode = "walk" | "taxi";

export interface TravelLeg {
  mode: TravelMode;
  km: number;
  minutes: number;
}

// Real road route between two stops, as returned by the backend /api/route proxy.
export interface RouteResult {
  km: number; // road distance in kilometres
  carMinutes: number; // driving duration in minutes (OSRM)
}

interface Coord {
  lat: number;
  lon: number;
}

const EARTH_RADIUS_KM = 6371;

// Great-circle distance between two coordinates, in kilometres.
export function haversineKm(a: Coord, b: Coord): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

// Short hops are shown as a walk; beyond this, as a taxi. (A taxi is always
// faster per km, so "least time" alone would never pick walking — we use a
// practical distance threshold instead, then show that mode's real duration.)
const WALK_MAX_KM = 1.5;
const WALK_KMH = 5;
const TAXI_KMH = 28; // fallback-only average when no routed duration is available

// Build a display leg from a known road distance (km) and driving time (minutes).
// Walk time is derived from the real road distance at walking speed.
export function legFor(km: number, carMinutes: number): TravelLeg {
  const walkMinutes = Math.max(1, Math.round((km / WALK_KMH) * 60));
  const mode: TravelMode = km <= WALK_MAX_KM ? "walk" : "taxi";
  return { mode, km, minutes: mode === "walk" ? walkMinutes : Math.max(1, Math.round(carMinutes)) };
}

// Offline fallback used when the routing proxy is unavailable: straight-line
// distance with a rough driving speed. Returns null when a coordinate is missing.
export function estimateLeg(a?: Coord, b?: Coord): TravelLeg | null {
  if (!a || !b) return null;
  const km = haversineKm(a, b);
  return legFor(km, (km / TAXI_KMH) * 60);
}

// "0.9 km" / "12 km" for display.
export function formatKm(km: number): string {
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

// "11 min" / "3 h 30" for display.
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m}` : `${h} h`;
}
