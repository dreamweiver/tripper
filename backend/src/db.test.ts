import { jest } from "@jest/globals";

const transaction = jest.fn<(fn: (txn: unknown) => unknown[]) => Promise<unknown[]>>();
const neon = jest.fn(() => ({ transaction }));
jest.unstable_mockModule("@neondatabase/serverless", () => ({ neon }));

const { createNeonDb } = await import("./db.js");

test("upserts each change and returns every record as ISO timestamps", async () => {
  const queries: [string, unknown[]][] = [];
  transaction.mockImplementation(async (fn) => {
    const txn = {
      query: (text: string, params: unknown[]) => {
        queries.push([text, params]);
        return {};
      },
    };
    fn(txn);
    return [[], [{ id: "t1", data: null, updated_at: new Date("2026-02-03T04:05:06Z") }]];
  });
  const db = createNeonDb("postgres://x");
  const records = await db.sync("user_1", [
    { id: "t1", updatedAt: "2026-02-03T04:05:06.000Z", data: null },
    {
      id: "t2",
      updatedAt: "2026-02-03T04:05:07.000Z",
      data: { trip: { id: "t2" }, events: [], legModes: {} } as never,
    },
  ]);
  expect(records).toEqual([{ id: "t1", data: null, updatedAt: "2026-02-03T04:05:06.000Z" }]);
  expect(queries).toHaveLength(3);
  expect(queries[0]![1]).toEqual(["user_1", "t1", null, "2026-02-03T04:05:06.000Z"]);
  expect(queries[1]![1][2]).toContain('"t2"');
  expect(queries[2]![1]).toEqual(["user_1"]);
});
