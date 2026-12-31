import type { RouteResult } from "@tripper/shared";

// OSRM public demo server. It only hosts the driving profile (foot/bike return
// the same driving route), so we use it for the real road distance + driving
// time; walking time is derived from the distance on the client.
const ENDPOINT = "https://router.project-osrm.org/route/v1/driving";
const USER_AGENT = "tripper/0.1 (trip planner; contact: https://github.com/dreamweiver/tripper)";

interface OsrmResponse {
  code?: string;
  routes?: Array<{ distance?: number; duration?: number }>;
}

interface Coord {
  lat: number;
  lon: number;
}

// Real road route between two coordinates: distance (km) + driving time (min).
export async function routeLeg(from: Coord, to: Coord): Promise<RouteResult> {
  // OSRM takes lon,lat order.
  const coords = `${from.lon},${from.lat};${to.lon},${to.lat}`;
  const res = await fetch(`${ENDPOINT}/${coords}?overview=false`, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`OSRM ${res.status}`);
  const body = (await res.json()) as OsrmResponse;
  const route = body.routes?.[0];
  if (
    body.code !== "Ok" ||
    !route ||
    route.distance === undefined ||
    route.duration === undefined
  ) {
    throw new Error(`OSRM no route (${body.code ?? "unknown"})`);
  }
  return { km: route.distance / 1000, carMinutes: route.duration / 60 };
}
