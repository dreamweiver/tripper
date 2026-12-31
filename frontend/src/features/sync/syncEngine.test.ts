import type { SyncRecord, TimelineEvent, Trip } from "@tripper/shared";
import {
  EMPTY_SLICE,
  applyRecords,
  bundleOf,
  collectChanges,
  snapshotOf,
  type SyncMeta,
  type TripSlice,
} from "./syncEngine";

const trip = (id: string, destination = "Paris"): Trip => ({
  id,
  destination,
  startDate: "2999-01-01",
  endDate: "2999-01-02",
  createdAt: "2026-01-01T00:00:00.000Z",
});
const event = (id: string, tripId: string): TimelineEvent => ({
  id,
  tripId,
  dayIndex: 0,
  order: 0,
  kind: "place",
  title: id,
  notes: [],
});

const slice: TripSlice = {
  trips: [trip("a"), trip("b")],
  events: [event("e1", "a"), event("e2", "a"), event("e3", "b")],
  legModes: { "e1>e2": "walk", "e3>e3": "taxi" },
};
const meta = (records: SyncMeta["records"] = {}): SyncMeta => ({ owner: "u", records });
const NOW = "2026-06-01T00:00:00.000Z";

test("bundleOf gathers one trip's events and leg modes", () => {
  const bundle = bundleOf(slice, "a")!;
  expect(bundle.events.map((e) => e.id)).toEqual(["e1", "e2"]);
  expect(bundle.legModes).toEqual({ "e1>e2": "walk" });
  expect(bundleOf(slice, "zzz")).toBeNull();
  expect(snapshotOf(slice, "zzz")).toBeNull();
});

describe("collectChanges", () => {
  test("uploads every trip when nothing has been synced yet", () => {
    const { changes } = collectChanges(slice, meta(), NOW);
    expect(changes.map((c) => c.id)).toEqual(["a", "b"]);
    expect(changes.every((c) => c.updatedAt === NOW)).toBe(true);
  });

  test("uploads only trips that differ from their last synced snapshot", () => {
    const m = meta({
      a: { updatedAt: "x", snapshot: snapshotOf(slice, "a") },
      b: { updatedAt: "x", snapshot: "stale" },
    });
    expect(collectChanges(slice, m, NOW).changes.map((c) => c.id)).toEqual(["b"]);
  });

  test("sends a tombstone for a trip deleted locally", () => {
    const m = meta({
      gone: { updatedAt: "x", snapshot: "{}" },
      already: { updatedAt: "x", snapshot: null },
    });
    const { changes, sent } = collectChanges(EMPTY_SLICE, m, NOW);
    expect(changes).toEqual([{ id: "gone", updatedAt: NOW, data: null }]);
    expect(sent).toEqual({ gone: null });
  });
});

describe("applyRecords", () => {
  const record = (id: string, updatedAt: string, data: SyncRecord["data"]): SyncRecord => ({
    id,
    updatedAt,
    data,
  });

  test("pulls a trip that only exists on the server", () => {
    const data = bundleOf(slice, "a");
    const out = applyRecords(EMPTY_SLICE, meta(), [record("a", NOW, data)], {}, NOW);
    expect(out.slice.trips.map((t) => t.id)).toEqual(["a"]);
    expect(out.slice.events).toHaveLength(2);
    expect(out.slice.legModes).toEqual({ "e1>e2": "walk" });
    expect(out.meta.records.a?.snapshot).toBe(snapshotOf(out.slice, "a"));
  });

  test("replaces local data with a newer server version", () => {
    const m = meta({
      a: { updatedAt: "2026-01-01T00:00:00.000Z", snapshot: snapshotOf(slice, "a") },
    });
    const newer = { trip: trip("a", "Rome"), events: [event("e9", "a")], legModes: {} };
    const out = applyRecords(slice, m, [record("a", NOW, newer)], {}, NOW);
    expect(out.slice.trips.find((t) => t.id === "a")?.destination).toBe("Rome");
    expect(out.slice.events.filter((e) => e.tripId === "a").map((e) => e.id)).toEqual(["e9"]);
    expect(out.slice.legModes).toEqual({ "e3>e3": "taxi" });
    expect(out.slice.trips.map((t) => t.id).sort()).toEqual(["a", "b"]);
  });

  test("applies a server tombstone", () => {
    const m = meta({
      a: { updatedAt: "2026-01-01T00:00:00.000Z", snapshot: snapshotOf(slice, "a") },
    });
    const out = applyRecords(slice, m, [record("a", NOW, null)], {}, NOW);
    expect(out.slice.trips.map((t) => t.id)).toEqual(["b"]);
    expect(out.slice.events.every((e) => e.tripId === "b")).toBe(true);
    expect(out.meta.records.a?.snapshot).toBeNull();
  });

  test("keeps a trip edited locally while the request was in flight", () => {
    const m = meta({ a: { updatedAt: "2026-01-01T00:00:00.000Z", snapshot: "older-local" } });
    const out = applyRecords(slice, m, [record("a", NOW, null)], {}, NOW);
    expect(out.slice).toBe(slice);
  });

  test("ignores records that are not newer than what we hold", () => {
    const m = meta({ a: { updatedAt: NOW, snapshot: snapshotOf(slice, "a") } });
    const out = applyRecords(slice, m, [record("a", NOW, null)], {}, "2026-07-01T00:00:00.000Z");
    expect(out.slice).toBe(slice);
  });

  test("records our own upload as synced", () => {
    const { sent } = collectChanges(slice, meta(), NOW);
    const out = applyRecords(slice, meta(), [record("a", NOW, bundleOf(slice, "a"))], sent, NOW);
    expect(out.slice).toBe(slice);
    expect(out.meta.records.a).toEqual({ updatedAt: NOW, snapshot: snapshotOf(slice, "a") });
  });

  test("lets a newer version from another device override our upload", () => {
    const { sent } = collectChanges(slice, meta(), NOW);
    const theirs = { trip: trip("a", "Rome"), events: [], legModes: {} };
    const later = "2026-06-02T00:00:00.000Z";
    const out = applyRecords(slice, meta(), [record("a", later, theirs)], sent, NOW);
    expect(out.slice.trips.find((t) => t.id === "a")?.destination).toBe("Rome");
  });
});
