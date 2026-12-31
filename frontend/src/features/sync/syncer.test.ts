import { useTripStore } from "../../stores/tripStore";
import { syncOnce } from "./syncer";

const getToken = async () => "tok";
const input = { destination: "Kyoto", startDate: "2999-01-01", endDate: "2999-01-02" };

function mockFetch(handler: (body: { changes: { id: string; updatedAt: string }[] }) => unknown) {
  const fn = jest.fn(async (_url: string, init: RequestInit) => ({
    ok: true,
    status: 200,
    json: async () => handler(JSON.parse(init.body as string)),
  }));
  global.fetch = fn as unknown as typeof fetch;
  return fn;
}

beforeEach(() => {
  localStorage.clear();
  useTripStore.setState({ trips: [], events: [], legModes: {} });
});

test("does nothing without a session token", async () => {
  const fn = mockFetch(() => ({ records: [] }));
  await syncOnce({ userId: "u1", getToken: async () => null, pull: true });
  expect(fn).not.toHaveBeenCalled();
});

test("uploads local trips with the bearer token and remembers them", async () => {
  const trip = useTripStore.getState().addTrip(input);
  const fn = mockFetch((body) => ({
    records: body.changes.map((c) => ({ ...c, data: {} })),
  }));
  await syncOnce({ userId: "u1", getToken });
  const [url, init] = fn.mock.calls[0]!;
  expect(url).toBe("/api/sync");
  expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
  expect(JSON.parse(init.body as string).changes[0].id).toBe(trip.id);

  // Unchanged afterwards: no request unless a pull is forced.
  await syncOnce({ userId: "u1", getToken });
  expect(fn).toHaveBeenCalledTimes(1);
  await syncOnce({ userId: "u1", getToken, pull: true });
  expect(fn).toHaveBeenCalledTimes(2);
});

test("pulls trips stored on the server", async () => {
  const remote = {
    trip: { id: "r1", ...input, createdAt: "2026-01-01T00:00:00.000Z" },
    events: [],
    legModes: {},
  };
  mockFetch(() => ({
    records: [{ id: "r1", updatedAt: new Date().toISOString(), data: remote }],
  }));
  await syncOnce({ userId: "u1", getToken, pull: true });
  expect(useTripStore.getState().trips.map((t) => t.id)).toEqual(["r1"]);
});

test("clears another account's trips from this browser", async () => {
  useTripStore.getState().addTrip(input);
  localStorage.setItem("tripper.sync", JSON.stringify({ owner: "someone-else", records: {} }));
  const fn = mockFetch(() => ({ records: [] }));
  await syncOnce({ userId: "u2", getToken, pull: true });
  expect(useTripStore.getState().trips).toEqual([]);
  expect(JSON.parse(fn.mock.calls[0]![1].body as string).changes).toEqual([]);
  expect(JSON.parse(localStorage.getItem("tripper.sync")!).owner).toBe("u2");
});

test("treats unreadable sync metadata as a first sync", async () => {
  localStorage.setItem("tripper.sync", "{not json");
  useTripStore.getState().addTrip(input);
  const fn = mockFetch(() => ({ records: [] }));
  await syncOnce({ userId: "u1", getToken });
  expect(JSON.parse(fn.mock.calls[0]![1].body as string).changes).toHaveLength(1);
});

test("throws when the server rejects the request", async () => {
  useTripStore.getState().addTrip(input);
  global.fetch = jest.fn(async () => ({ ok: false, status: 503 })) as unknown as typeof fetch;
  await expect(syncOnce({ userId: "u1", getToken })).rejects.toThrow("503");
});
