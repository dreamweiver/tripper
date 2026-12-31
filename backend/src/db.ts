import { neon } from "@neondatabase/serverless";
import type { SyncRecord } from "@tripper/shared";

/** Storage for synced trips. Kept behind an interface so routes can be tested without a database. */
export interface TripDb {
  /** Apply the user's changes (newest `updatedAt` wins) and return every record they own. */
  sync(userId: string, changes: SyncRecord[]): Promise<SyncRecord[]>;
}

interface Row {
  id: string;
  data: SyncRecord["data"];
  updated_at: string | Date;
}

export function createNeonDb(connectionString: string): TripDb {
  const sql = neon(connectionString);
  return {
    async sync(userId, changes) {
      const results = await sql.transaction((txn) => [
        ...changes.map((c) =>
          txn.query(
            `INSERT INTO trips (user_id, id, data, updated_at)
             VALUES ($1, $2, $3, $4::timestamptz)
             ON CONFLICT (user_id, id) DO UPDATE
               SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at
               WHERE trips.updated_at < EXCLUDED.updated_at`,
            [userId, c.id, c.data === null ? null : JSON.stringify(c.data), c.updatedAt],
          ),
        ),
        txn.query("SELECT id, data, updated_at FROM trips WHERE user_id = $1", [userId]),
      ]);
      const rows = results[results.length - 1] as unknown as Row[];
      return rows.map((r) => ({
        id: r.id,
        data: r.data,
        updatedAt: new Date(r.updated_at).toISOString(),
      }));
    },
  };
}
