import express, { type Express } from "express";
import { searchRouter } from "./routes/search.js";
import { nearbyRouter } from "./routes/nearby.js";
import { destinationsRouter } from "./routes/destinations.js";
import { routeRouter } from "./routes/route.js";

// App factory (not a running server) so tests can mount it without a port.
export function createApp(): Express {
  const app = express();
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/search", searchRouter());
  app.use("/api/nearby", nearbyRouter());
  app.use("/api/destinations", destinationsRouter());
  app.use("/api/route", routeRouter());
  return app;
}
