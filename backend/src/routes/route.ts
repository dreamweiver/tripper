import { Router } from "express";
import type { RouteResult } from "@tripper/shared";
import { routeLeg } from "../providers/osrm.js";
import { TtlCache } from "../cache.js";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const cache = new TtlCache<RouteResult>();

// Real road route between two stops (distance + driving time) via OSRM.
// Expects fromLat/fromLon/toLat/toLon query params.
export function routeRouter(): Router {
  const router = Router();
  router.get("/", async (req, res) => {
    const fromLat = Number(req.query.fromLat);
    const fromLon = Number(req.query.fromLon);
    const toLat = Number(req.query.toLat);
    const toLon = Number(req.query.toLon);
    if (![fromLat, fromLon, toLat, toLon].every(Number.isFinite)) {
      res.status(400).json({ error: "Missing or invalid from/to coordinates" });
      return;
    }
    // Round to ~11m so near-identical legs reuse the cache.
    const k = (n: number) => n.toFixed(4);
    const key = `${k(fromLat)},${k(fromLon)}>${k(toLat)},${k(toLon)}`;
    const cached = cache.get(key);
    if (cached) {
      res.json(cached);
      return;
    }
    try {
      const result = await routeLeg({ lat: fromLat, lon: fromLon }, { lat: toLat, lon: toLon });
      cache.set(key, result, CACHE_TTL_MS);
      res.json(result);
    } catch {
      res.status(503).json({ error: "Routing is unavailable right now" });
    }
  });
  return router;
}
