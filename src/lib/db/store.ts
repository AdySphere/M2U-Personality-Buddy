import type { Row, TableName } from "./types";

export interface Query {
  eq?: Record<string, unknown>;
  in?: { column: string; values: unknown[] };
  gte?: Record<string, string>;
  order?: { column: string; ascending?: boolean };
  limit?: number;
}

/**
 * Minimal table-oriented data access used by every repository.
 * Implemented by Supabase (Postgres + RLS) and by a local demo store.
 * Repositories must always scope private tables by user_id themselves
 * (defence in depth: RLS also enforces it in Supabase).
 */
export interface Db {
  readonly kind: "supabase" | "demo";
  list<T extends TableName>(table: T, q?: Query): Promise<Row<T>[]>;
  first<T extends TableName>(table: T, q: Query): Promise<Row<T> | null>;
  insert<T extends TableName>(table: T, values: Partial<Row<T>>): Promise<Row<T>>;
  /** Insert without reading the row back (for write-only tables such as the contact inbox). */
  append<T extends TableName>(table: T, values: Partial<Row<T>>): Promise<void>;
  update<T extends TableName>(table: T, eq: Record<string, unknown>, patch: Partial<Row<T>>): Promise<Row<T>[]>;
  upsert<T extends TableName>(table: T, values: Partial<Row<T>>): Promise<Row<T>>;
  remove<T extends TableName>(table: T, eq: Record<string, unknown>): Promise<void>;
  count<T extends TableName>(table: T, q?: Query): Promise<number>;
}

export class DbError extends Error {
  constructor(message: string, readonly cause?: unknown) {
    super(message);
    this.name = "DbError";
  }
}
