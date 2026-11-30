import { jest } from "@jest/globals";
import { searchDestinations } from "./photon.js";

afterEach(() => jest.restoreAllMocks());

// Build a Photon-style GeoJSON feature.
const feature = (
  type: string,
  name: string,
  country: string | undefined,
  lon: number,
  lat: number,
) => ({
  geometry: { coordinates: [lon, lat] },
  properties: { type, name, ...(country ? { country } : {}) },
});

test("keeps only cities/regions/countries, labels with country, and ranks city-first", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      features: [
        feature("street", "Seoul Station Road", "South Korea", 126.97, 37.55), // dropped
        feature("country", "South Korea", "South Korea", 127.7, 36.6), // after the city
        feature("city", "Seoul", "South Korea", 126.98, 37.57), // first
      ],
    }),
  }) as unknown as typeof fetch;

  const results = await searchDestinations("seo");

  expect(results).toEqual([
    { label: "Seoul, South Korea", lat: 37.57, lon: 126.98 },
    { label: "South Korea", lat: 36.6, lon: 127.7 },
  ]);
});

test("de-duplicates repeated labels, keeping the first", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      features: [
        feature("city", "Paris", "France", 2.35, 48.85),
        feature("city", "Paris", "France", 2.34, 48.86),
      ],
    }),
  }) as unknown as typeof fetch;

  const results = await searchDestinations("par");
  expect(results).toEqual([{ label: "Paris, France", lat: 48.85, lon: 2.35 }]);
});

test("requests English names", async () => {
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ features: [] }) });
  global.fetch = fetchMock as unknown as typeof fetch;

  await searchDestinations("tok");
  expect(fetchMock.mock.calls[0][0] as string).toMatch(/lang=en/);
});

test("throws on a non-ok upstream response", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 }) as unknown as typeof fetch;
  await expect(searchDestinations("x")).rejects.toThrow();
});
