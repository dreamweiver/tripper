export type TravelMode = "walk" | "cycle" | "taxi";

// Modes offered in the switcher, in display order. (Bus/transit isn't available
// on free OSM routing, so it's not included.)
export const TRAVEL_MODES: readonly TravelMode[] = ["walk", "cycle", "taxi"] as const;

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

// Short hops default to walking; beyond this, to a taxi. (A taxi is always
// faster per km, so "least time" alone would never pick walking — we use a
// practical distance threshold, then let the user switch modes.)
const WALK_MAX_KM = 1.5;
const SPEED_KMH: Record<"walk" | "cycle", number> = { walk: 5, cycle: 15 };
const TAXI_FALLBACK_KMH = 28; // used only when no routed duration is available

// The mode shown by default for a given road distance.
export function autoMode(km: number): TravelMode {
  return km <= WALK_MAX_KM ? "walk" : "taxi";
}

// Travel time (minutes) for a mode on a given route. Walk/cycle are derived from
// the real road distance; taxi uses OSRM's driving duration.
export function minutesForMode(mode: TravelMode, route: RouteResult): number {
  if (mode === "taxi") return Math.max(1, Math.round(route.carMinutes));
  return Math.max(1, Math.round((route.km / SPEED_KMH[mode]) * 60));
}

// Offline fallback used when the routing proxy is unavailable: straight-line
// distance with a rough driving speed. Returns null when a coordinate is missing.
export function estimateRoute(a?: Coord, b?: Coord): RouteResult | null {
  if (!a || !b) return null;
  const km = haversineKm(a, b);
  return { km, carMinutes: (km / TAXI_FALLBACK_KMH) * 60 };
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
