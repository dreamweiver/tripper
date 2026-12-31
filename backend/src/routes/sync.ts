import express, { Router } from "express";
import type { SyncRecord, SyncResponse } from "@tripper/shared";
import type { TripDb } from "../db.js";
import { requireUser, type VerifyUser } from "../auth.js";

const MAX_CHANGES = 500;
const MAX_BODY = "2mb";
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

function parseChange(value: unknown, now: number): SyncRecord | null {
  if (typeof value !== "object" || value === null) return null;
  const { id, updatedAt, data } = value as Record<string, unknown>;
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return null;
  if (typeof updatedAt !== "string") return null;
  const time = Date.parse(updatedAt);
  if (Number.isNaN(time)) return null;
  if (data !== null && (typeof data !== "object" || Array.isArray(data))) return null;
  // A far-future clock must not be able to win every later conflict.
  const clamped = new Date(Math.min(time, now + MAX_CLOCK_SKEW_MS)).toISOString();
  return { id, updatedAt: clamped, data: data as SyncRecord["data"] };
}

// POST /api/sync — send local changes, get back every record the user owns.
export function syncRouter(db: TripDb, verify: VerifyUser): Router {
  const router = Router();
  router.use(requireUser(verify));
  router.post("/", express.json({ limit: MAX_BODY }), async (req, res) => {
    const raw = (req.body as { changes?: unknown } | undefined)?.changes;
    if (!Array.isArray(raw) || raw.length > MAX_CHANGES) {
      res.status(400).json({ error: "Invalid changes" });
      return;
    }
    const now = Date.now();
    const changes = raw.map((c) => parseChange(c, now));
    if (changes.some((c) => c === null)) {
      res.status(400).json({ error: "Invalid change" });
      return;
    }
    try {
      const records = await db.sync(res.locals.userId as string, changes as SyncRecord[]);
      const body: SyncResponse = { records };
      res.json(body);
    } catch {
      res.status(503).json({ error: "Sync unavailable" });
    }
  });
  return router;
}
