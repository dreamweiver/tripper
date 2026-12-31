import { jest } from "@jest/globals";
import request from "supertest";
import type { SyncRecord } from "@tripper/shared";
import { createApp } from "../app.js";
import type { TripDb } from "../db.js";

const verify = async (token: string) => (token === "good" ? "user_1" : null);
const bundle = { trip: { id: "t1" }, events: [], legModes: {} };

function appWith(db: TripDb) {
  return createApp({ db, verify });
}

const auth = { Authorization: "Bearer good" };

test("rejects requests without a valid session token", async () => {
  const db: TripDb = { sync: jest.fn<TripDb["sync"]>() };
  const app = appWith(db);
  expect((await request(app).post("/api/sync").send({ changes: [] })).status).toBe(401);
  const bad = await request(app)
    .post("/api/sync")
    .set("Authorization", "Bearer nope")
    .send({ changes: [] });
  expect(bad.status).toBe(401);
  expect(db.sync).not.toHaveBeenCalled();
});

test("syncs changes for the authenticated user and returns the records", async () => {
  const records: SyncRecord[] = [{ id: "t1", updatedAt: "2026-01-01T00:00:00.000Z", data: null }];
  const sync = jest.fn<TripDb["sync"]>().mockResolvedValue(records);
  const res = await request(appWith({ sync }))
    .post("/api/sync")
    .set(auth)
    .send({ changes: [{ id: "t1", updatedAt: "2026-01-01T00:00:00.000Z", data: bundle }] });
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ records });
  expect(sync).toHaveBeenCalledWith("user_1", [
    { id: "t1", updatedAt: "2026-01-01T00:00:00.000Z", data: bundle },
  ]);
});

test("clamps a far-future updatedAt", async () => {
  const sync = jest.fn<TripDb["sync"]>().mockResolvedValue([]);
  await request(appWith({ sync }))
    .post("/api/sync")
    .set(auth)
    .send({ changes: [{ id: "t1", updatedAt: "2999-01-01T00:00:00.000Z", data: null }] });
  const sent = sync.mock.calls[0]![1][0]!;
  expect(Date.parse(sent.updatedAt)).toBeLessThan(Date.now() + 6 * 60 * 1000);
});

test.each([
  ["missing changes", {}],
  ["non-array changes", { changes: "x" }],
  ["too many changes", { changes: Array.from({ length: 501 }, () => ({})) }],
  ["bad id", { changes: [{ id: "", updatedAt: "2026-01-01", data: null }] }],
  ["bad date", { changes: [{ id: "a", updatedAt: "nope", data: null }] }],
  ["non-string date", { changes: [{ id: "a", updatedAt: 5, data: null }] }],
  ["bad data", { changes: [{ id: "a", updatedAt: "2026-01-01", data: "x" }] }],
  ["non-object change", { changes: [7] }],
])("returns 400 for %s", async (_name, body) => {
  const sync = jest.fn<TripDb["sync"]>();
  const res = await request(appWith({ sync })).post("/api/sync").set(auth).send(body);
  expect(res.status).toBe(400);
  expect(sync).not.toHaveBeenCalled();
});

test("returns 503 when the database fails", async () => {
  const sync = jest.fn<TripDb["sync"]>().mockRejectedValue(new Error("down"));
  const res = await request(appWith({ sync })).post("/api/sync").set(auth).send({ changes: [] });
  expect(res.status).toBe(503);
});

test("returns 503 when sync is not configured", async () => {
  const saved = { ...process.env };
  delete process.env.DATABASE_URL;
  delete process.env.CLERK_SECRET_KEY;
  try {
    const res = await request(createApp()).post("/api/sync").send({ changes: [] });
    expect(res.status).toBe(503);
  } finally {
    process.env = saved;
  }
});
