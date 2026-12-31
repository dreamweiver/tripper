import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../app.js";

afterEach(() => jest.restoreAllMocks());

const photon = {
  features: [
    {
      geometry: { coordinates: [2.35, 48.85] },
      properties: { name: "Paris", country: "France", type: "city" },
    },
  ],
};

test("returns an empty list for short queries without calling upstream", async () => {
  const fetchMock = jest.fn();
  global.fetch = fetchMock as unknown as typeof fetch;
  const res = await request(createApp()).get("/api/destinations").query({ q: "p" });
  expect(res.body).toEqual([]);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("returns destinations and serves repeats from cache", async () => {
  const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => photon });
  global.fetch = fetchMock as unknown as typeof fetch;
  const app = createApp();
  const first = await request(app).get("/api/destinations").query({ q: "Parisx" });
  expect(first.body[0]).toMatchObject({ label: "Paris, France" });
  await request(app).get("/api/destinations").query({ q: "parisx" });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("returns 503 when the upstream fails", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;
  const res = await request(createApp()).get("/api/destinations").query({ q: "Failville" });
  expect(res.status).toBe(503);
});

test("treats a missing q as empty", async () => {
  const res = await request(createApp()).get("/api/destinations");
  expect(res.body).toEqual([]);
});
