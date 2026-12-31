import type { SyncRequest, SyncResponse } from "@tripper/shared";
import { useTripStore } from "../../stores/tripStore";
import {
  EMPTY_SLICE,
  applyRecords,
  collectChanges,
  type SyncMeta,
  type TripSlice,
} from "./syncEngine";

const META_KEY = "tripper.sync";

function readMeta(): SyncMeta | null {
  try {
    const raw = localStorage.getItem(META_KEY);
    return raw ? (JSON.parse(raw) as SyncMeta) : null;
  } catch {
    return null;
  }
}

function sliceOf(): TripSlice {
  const { trips, events, legModes } = useTripStore.getState();
  return { trips, events, legModes };
}

export interface SyncOptions {
  userId: string;
  getToken: () => Promise<string | null>;
  /** Pull from the server even when there is nothing to upload. */
  pull?: boolean;
}

/** One sync round: upload local changes, then merge whatever the server holds. */
export async function syncOnce({ userId, getToken, pull = false }: SyncOptions): Promise<void> {
  const token = await getToken();
  if (!token) return;

  let meta = readMeta();
  if (meta && meta.owner !== userId) {
    // A different account used this browser before: never show or upload its trips.
    useTripStore.setState(EMPTY_SLICE);
    meta = null;
  }
  const current: SyncMeta = meta ?? { owner: userId, records: {} };

  const sentAt = new Date().toISOString();
  const before = sliceOf();
  const { changes, sent } = collectChanges(before, current, sentAt);
  if (changes.length === 0 && !pull) return;
  const body: SyncRequest = { changes };
  const res = await fetch("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Sync failed (${res.status})`);
  const { records } = (await res.json()) as SyncResponse;

  const latest = sliceOf();
  const merged = applyRecords(latest, current, records, sent, sentAt);
  // Writing identical data back would re-trigger the store subscription forever.
  if (merged.slice !== latest) useTripStore.setState(merged.slice);
  localStorage.setItem(META_KEY, JSON.stringify(merged.meta));
}
