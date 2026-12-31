import { fetchSearch, fetchNearby } from "./api";

afterEach(() => jest.restoreAllMocks());

test("fetchSearch calls /api/search with the encoded query and returns json", async () => {
  const fetchMock = jest
    .fn()
    .mockResolvedValue({ ok: true, json: async () => [{ title: "Louvre" }] });
  global.fetch = fetchMock as unknown as typeof fetch;
  const results = await fetchSearch("new york");
  // URLSearchParams encodes spaces as "+".
  expect(fetchMock.mock.calls[0][0]).toContain("/api/search?q=new+york");
  expect(results).toEqual([{ title: "Louvre" }]);
});

test("fetchSearch throws on a non-ok response", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 }) as unknown as typeof fetch;
  await expect(fetchSearch("x")).rejects.toThrow();
});

test("fetchNearby calls /api/nearby with lat and lon", async () => {
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });
  global.fetch = fetchMock as unknown as typeof fetch;
  await fetchNearby(48.86, 2.33);
  expect(fetchMock.mock.calls[0][0]).toContain("/api/nearby?lat=48.86&lon=2.33");
});

import { fetchNearbyEateries, fetchRoute } from "./api";

test("fetchSearch passes the bias coordinates", async () => {
  const f = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });
  global.fetch = f as unknown as typeof fetch;
  await fetchSearch("x", { lat: 1, lon: 2 });
  expect(f.mock.calls[0][0]).toContain("lat=1&lon=2");
});

test("fetchNearbyEateries requests eateries", async () => {
  const f = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });
  global.fetch = f as unknown as typeof fetch;
  await fetchNearbyEateries(1, 2);
  expect(f.mock.calls[0][0]).toBe("/api/nearby?lat=1&lon=2&eateries=1");
});

test("fetchRoute returns the route and throws on failure", async () => {
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ km: 1, carMinutes: 2 }) })
    .mockResolvedValueOnce({ ok: false, status: 500 }) as unknown as typeof fetch;
  expect(await fetchRoute({ lat: 1, lon: 2 }, { lat: 3, lon: 4 })).toEqual({
    km: 1,
    carMinutes: 2,
  });
  await expect(fetchRoute({ lat: 1, lon: 2 }, { lat: 3, lon: 4 })).rejects.toThrow("route 500");
});
