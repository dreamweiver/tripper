import { fetchDestinations } from "./destinationsApi";

afterEach(() => jest.restoreAllMocks());

test("fetches encoded destinations", async () => {
  const f = jest.fn().mockResolvedValue({ ok: true, json: async () => [{ label: "Paris" }] });
  global.fetch = f as unknown as typeof fetch;
  expect(await fetchDestinations("São Paulo")).toEqual([{ label: "Paris" }]);
  expect(f).toHaveBeenCalledWith("/api/destinations?q=S%C3%A3o%20Paulo");
});

test("throws on a failed response", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 }) as unknown as typeof fetch;
  await expect(fetchDestinations("Paris")).rejects.toThrow("destinations 503");
});
