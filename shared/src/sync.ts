import type { Trip } from "./trip.js";
import type { TimelineEvent } from "./timeline.js";
import type { TravelMode } from "./travel.js";

/** Everything that belongs to one trip, synced as a single unit. */
export interface TripBundle {
  trip: Trip;
  events: TimelineEvent[];
  legModes: Record<string, TravelMode>;
}

/**
 * One synced trip. `data: null` is a tombstone (the trip was deleted).
 * `updatedAt` is an ISO timestamp; the newest one wins on conflict.
 */
export interface SyncRecord {
  id: string;
  updatedAt: string;
  data: TripBundle | null;
}

export interface SyncRequest {
  changes: SyncRecord[];
}

export interface SyncResponse {
  records: SyncRecord[];
}
