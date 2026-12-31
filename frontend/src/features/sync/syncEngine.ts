import type { SyncRecord, TimelineEvent, Trip, TravelMode, TripBundle } from "@tripper/shared";

/** The part of the trip store that is synced. */
export interface TripSlice {
  trips: Trip[];
  events: TimelineEvent[];
  legModes: Record<string, TravelMode>;
}

/** What we last agreed on with the server, per trip. `snapshot: null` = deleted. */
export interface SyncMeta {
  owner: string;
  records: Record<string, { updatedAt: string; snapshot: string | null }>;
}

export const EMPTY_SLICE: TripSlice = { trips: [], events: [], legModes: {} };

function legFrom(key: string): string | undefined {
  return key.split(">")[0];
}

export function bundleOf(slice: TripSlice, tripId: string): TripBundle | null {
  const trip = slice.trips.find((t) => t.id === tripId);
  if (!trip) return null;
  const events = slice.events.filter((e) => e.tripId === tripId);
  const ids = new Set(events.map((e) => e.id));
  const legModes: Record<string, TravelMode> = {};
  for (const [key, mode] of Object.entries(slice.legModes)) {
    const from = legFrom(key);
    if (from && ids.has(from)) legModes[key] = mode;
  }
  return { trip, events, legModes };
}

export function snapshotOf(slice: TripSlice, tripId: string): string | null {
  const bundle = bundleOf(slice, tripId);
  return bundle ? JSON.stringify(bundle) : null;
}

/** Trips that changed (or were deleted) since the last sync, stamped with `now`. */
export function collectChanges(
  slice: TripSlice,
  meta: SyncMeta,
  now: string,
): { changes: SyncRecord[]; sent: Record<string, string | null> } {
  const changes: SyncRecord[] = [];
  const sent: Record<string, string | null> = {};
  for (const trip of slice.trips) {
    const snapshot = snapshotOf(slice, trip.id);
    if (meta.records[trip.id]?.snapshot !== snapshot) {
      changes.push({ id: trip.id, updatedAt: now, data: bundleOf(slice, trip.id) });
      sent[trip.id] = snapshot;
    }
  }
  const local = new Set(slice.trips.map((t) => t.id));
  for (const [id, rec] of Object.entries(meta.records)) {
    if (rec.snapshot !== null && !local.has(id)) {
      changes.push({ id, updatedAt: now, data: null });
      sent[id] = null;
    }
  }
  return { changes, sent };
}

function replaceTrip(slice: TripSlice, id: string, data: TripBundle | null): TripSlice {
  const oldIds = new Set(slice.events.filter((e) => e.tripId === id).map((e) => e.id));
  const legModes: Record<string, TravelMode> = {};
  for (const [key, mode] of Object.entries(slice.legModes)) {
    const from = legFrom(key);
    if (!from || !oldIds.has(from)) legModes[key] = mode;
  }
  const trips = slice.trips.filter((t) => t.id !== id);
  const events = slice.events.filter((e) => e.tripId !== id);
  if (!data) return { trips, events, legModes };
  return {
    trips: [data.trip, ...trips],
    events: [...events, ...data.events],
    legModes: { ...legModes, ...data.legModes },
  };
}

/**
 * Merge the server's records into the local slice. A record is applied only if
 * it is newer than what we have and the trip was not edited locally while the
 * request was in flight (that edit is uploaded on the next cycle instead).
 * `sent` holds the snapshots we uploaded at `sentAt`.
 */
export function applyRecords(
  slice: TripSlice,
  meta: SyncMeta,
  records: SyncRecord[],
  sent: Record<string, string | null>,
  sentAt: string,
): { slice: TripSlice; meta: SyncMeta } {
  let next = slice;
  const nextMeta: SyncMeta = { owner: meta.owner, records: { ...meta.records } };

  for (const rec of records) {
    const wasSent = rec.id in sent;
    const serverHoldsOurs = wasSent && Date.parse(rec.updatedAt) <= Date.parse(sentAt);
    if (serverHoldsOurs) {
      nextMeta.records[rec.id] = { updatedAt: rec.updatedAt, snapshot: sent[rec.id] ?? null };
      continue;
    }
    const known = nextMeta.records[rec.id];
    if (known && Date.parse(rec.updatedAt) <= Date.parse(known.updatedAt)) continue;
    const expected = wasSent ? (sent[rec.id] ?? null) : (known?.snapshot ?? null);
    if (snapshotOf(next, rec.id) !== expected) continue; // edited locally meanwhile
    next = replaceTrip(next, rec.id, rec.data);
    nextMeta.records[rec.id] = { updatedAt: rec.updatedAt, snapshot: snapshotOf(next, rec.id) };
  }
  return { slice: next, meta: nextMeta };
}
