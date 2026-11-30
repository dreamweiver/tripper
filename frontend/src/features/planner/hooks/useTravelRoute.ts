import { useEffect, useState } from "react";
import { estimateRoute, type RouteResult } from "@tripper/shared";
import { fetchRoute } from "../api";

interface Coord {
  lat: number;
  lon: number;
}

const legKey = (from?: Coord, to?: Coord) =>
  from && to
    ? `${from.lat.toFixed(4)},${from.lon.toFixed(4)}>${to.lat.toFixed(4)},${to.lon.toFixed(4)}`
    : "";

// Real road route between two stops via /api/route. Shows a straight-line
// estimate immediately, then refines with the routed result. Returns null when
// either coordinate is missing (connector renders plain). The routed result is
// stored keyed by the leg; the estimate is derived in render, so the effect only
// ever setStates from its async callback.
export function useTravelRoute(from?: Coord, to?: Coord): RouteResult | null {
  const key = legKey(from, to);
  const [routed, setRouted] = useState<{ key: string; route: RouteResult } | null>(null);

  useEffect(() => {
    if (!from || !to) return;
    let cancelled = false;
    void (async () => {
      try {
        const route = await fetchRoute(from, to);
        if (!cancelled) setRouted({ key, route });
      } catch {
        const fallback = estimateRoute(from, to);
        if (!cancelled && fallback) setRouted({ key, route: fallback });
      }
    })();
    return () => {
      cancelled = true;
    };
    // `key` captures the rounded from/to; the raw objects are new each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!from || !to) return null;
  // Routed result once it matches the current leg, else the instant estimate.
  return routed?.key === key ? routed.route : estimateRoute(from, to);
}
