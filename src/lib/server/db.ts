import "server-only";
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Database access.
 *
 * - DATABASE_URL set   -> PostgreSQL (Neon, Supabase, RDS, ...). Required in production.
 * - DATABASE_URL unset -> PGlite, an embedded PostgreSQL stored in ./data/pg, so local
 *   development needs no setup. Same SQL, same migrations.
 *
 * Migrations in db/migrations are applied automatically on first use.
 */

type Row = Record<string, unknown>;
export type Query = <T = Row>(sql: string, params?: unknown[]) => Promise<T[]>;
type Exec = (sql: string) => Promise<void>;
type Database = { query: Query; tx: <T>(fn: (q: Query, exec: Exec) => Promise<T>) => Promise<T> };

async function connect(): Promise<Database> {
  // Return dates as plain strings and numerics as numbers, identically on both drivers.
  const parsers: Record<number, (v: string) => unknown> = { 1082: (v) => v, 1700: Number, 20: Number };

  if (process.env.DATABASE_URL) {
    const { Pool, types } = await import("pg");
    for (const [oid, fn] of Object.entries(parsers)) types.setTypeParser(Number(oid), fn);
    const { attachDatabasePool } = await import("@vercel/functions");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    attachDatabasePool(pool); // on Vercel, closes idle connections before the function is paused; does nothing elsewhere
    pool.on("error", (e) => console.error("Idle database client error", e));
    return {
      query: async <T,>(sql: string, params?: unknown[]) => (await pool.query(sql, params)).rows as T[],
      tx: async (fn) => {
        const c = await pool.connect();
        try {
          await c.query("begin");
          const out = await fn(
            async <T,>(sql: string, params?: unknown[]) => (await c.query(sql, params)).rows as T[],
            async (sql) => void (await c.query(sql)),
          );
          await c.query("commit");
          return out;
        } catch (e) {
          await c.query("rollback").catch(() => {});
          throw e;
        } finally {
          c.release();
        }
      },
    };
  }

  if (process.env.NODE_ENV === "production" && !process.env.PGLITE_DIR) {
    throw new Error("DATABASE_URL is required in production. (Set PGLITE_DIR to use the embedded database on a single server.)");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR || path.join(process.cwd(), "data", "pg");
  if (!dir.startsWith("memory:")) await mkdir(dir, { recursive: true });
  const lite = await PGlite.create(dir, { parsers });
  return {
    query: async <T,>(sql: string, params?: unknown[]) => (await lite.query<T>(sql, params as never[])).rows,
    tx: (fn) =>
      lite.transaction((t) =>
        fn(
          async <T,>(sql: string, params?: unknown[]) => (await t.query<T>(sql, params as never[])).rows,
          async (sql) => void (await t.exec(sql)),
        ),
      ),
  };
}

async function migrate(db: Database) {
  const dir = path.join(process.cwd(), "db", "migrations");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  await db.tx(async (q, exec) => {
    await q("select pg_advisory_xact_lock(724001)"); // one server migrates at a time, even on an empty database
    await q("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
    const done = new Set((await q<{ name: string }>("select name from _migrations")).map((r) => r.name));
    for (const f of files) {
      if (done.has(f)) continue;
      await exec(await readFile(path.join(dir, f), "utf8"));
      await q("insert into _migrations(name) values ($1)", [f]);
    }
  });
}

// Survive hot reloads in development: PGlite allows a single connection to its folder.
const g = globalThis as { __akwaabaDb?: Promise<Database> };

export function getDb() {
  if (!g.__akwaabaDb) {
    g.__akwaabaDb = connect().then(async (db) => {
      await migrate(db);
      const { seed } = await import("./seed");
      await db.tx(seed);
      return db;
    });
    g.__akwaabaDb.catch(() => (g.__akwaabaDb = undefined));
  }
  return g.__akwaabaDb;
}

export const query: Query = async (sql, params) => (await getDb()).query(sql, params);
export async function tx<T>(fn: (q: Query) => Promise<T>): Promise<T> {
  return (await getDb()).tx(fn);
}
