import { Router } from "express";
import type { DestinationResult } from "@tripper/shared";
import { searchDestinations } from "../providers/photon.js";
import { TtlCache } from "../cache.js";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const cache = new TtlCache<DestinationResult[]>();

// Autocomplete for the "Where to?" field. Short queries return an empty list
// (the client only shows suggestions from 3 chars), so we never hammer the
// upstream geocoder on the first keystroke.
export function destinationsRouter(): Router {
  const router = Router();
  router.get("/", async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (q.length < 2) {
      res.json([]);
      return;
    }
    const key = q.toLowerCase();
    const cached = cache.get(key);
    if (cached) {
      res.json(cached);
      return;
    }
    try {
      const results = await searchDestinations(q);
      cache.set(key, results, CACHE_TTL_MS);
      res.json(results);
    } catch {
      res.status(503).json({ error: "Destination search is unavailable right now" });
    }
  });
  return router;
}
