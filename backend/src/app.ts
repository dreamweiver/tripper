import express, { type Express } from "express";
import { searchRouter } from "./routes/search.js";
import { nearbyRouter } from "./routes/nearby.js";
import { destinationsRouter } from "./routes/destinations.js";
import { routeRouter } from "./routes/route.js";
import { syncRouter } from "./routes/sync.js";
import { createNeonDb, type TripDb } from "./db.js";
import { clerkVerifier, type VerifyUser } from "./auth.js";

export interface AppOptions {
  db?: TripDb;
  verify?: VerifyUser;
}

// App factory (not a running server) so tests can mount it without a port.
export function createApp(options: AppOptions = {}): Express {
  const databaseUrl = process.env.DATABASE_URL;
  const clerkSecret = process.env.CLERK_SECRET_KEY;
  const db = options.db ?? (databaseUrl ? createNeonDb(databaseUrl) : undefined);
  const verify = options.verify ?? (clerkSecret ? clerkVerifier(clerkSecret) : undefined);
  const app = express();
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/search", searchRouter());
  app.use("/api/nearby", nearbyRouter());
  app.use("/api/destinations", destinationsRouter());
  app.use("/api/route", routeRouter());
  if (db && verify) {
    app.use("/api/sync", syncRouter(db, verify));
  } else {
    app.use("/api/sync", (_req, res) => {
      res.status(503).json({ error: "Sync is not configured" });
    });
  }
  return app;
}
