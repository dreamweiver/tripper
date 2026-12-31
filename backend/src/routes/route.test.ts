import { jest } from "@jest/globals";
import request from "supertest";
import { createApp } from "../app.js";

afterEach(() => jest.restoreAllMocks());

const q = { fromLat: "48.85", fromLon: "2.35", toLat: "48.86", toLon: "2.33" };

test("returns km and car minutes and caches the leg", async () => {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ code: "Ok", routes: [{ distance: 2000, duration: 600 }] }),
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  const app = createApp();
  const res = await request(app).get("/api/route").query(q);
  expect(res.body).toEqual({ km: 2, carMinutes: 10 });
  await request(app).get("/api/route").query(q);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("returns 400 for missing coordinates", async () => {
  const res = await request(createApp()).get("/api/route").query({ fromLat: "1" });
  expect(res.status).toBe(400);
});

test("returns 503 when routing fails", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;
  const res = await request(createApp())
    .get("/api/route")
    .query({ ...q, toLat: "10.1234" });
  expect(res.status).toBe(503);
});
