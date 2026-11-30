import { jest } from "@jest/globals";
import { routeLeg } from "./osrm.js";

afterEach(() => jest.restoreAllMocks());

const louvre = { lat: 48.8606, lon: 2.3376 };
const eiffel = { lat: 48.8584, lon: 2.2945 };

test("maps an OSRM route to km + driving minutes", async () => {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ code: "Ok", routes: [{ distance: 4038.9, duration: 612 }] }),
  });
  global.fetch = fetchMock as unknown as typeof fetch;

  const result = await routeLeg(louvre, eiffel);
  expect(result.km).toBeCloseTo(4.0389, 3);
  expect(result.carMinutes).toBeCloseTo(10.2, 1);

  // OSRM expects lon,lat order.
  const url = fetchMock.mock.calls[0][0] as string;
  expect(url).toContain("2.3376,48.8606;2.2945,48.8584");
});

test("throws when OSRM returns no route", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ code: "NoRoute", routes: [] }),
  }) as unknown as typeof fetch;
  await expect(routeLeg(louvre, eiffel)).rejects.toThrow();
});

test("throws on a non-ok upstream response", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 502 }) as unknown as typeof fetch;
  await expect(routeLeg(louvre, eiffel)).rejects.toThrow();
});
