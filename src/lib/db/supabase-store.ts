import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DbError, type Db, type Query } from "./store";
import { primaryKeys, type Row, type TableName } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
function apply(builder: any, q?: Query) {
  let b = builder;
  for (const [k, v] of Object.entries(q?.eq ?? {})) b = v === null ? b.is(k, null) : b.eq(k, v);
  if (q?.in) b = b.in(q.in.column, q.in.values);
  for (const [k, v] of Object.entries(q?.gte ?? {})) b = b.gte(k, v);
  if (q?.order) b = b.order(q.order.column, { ascending: q.order.ascending ?? true });
  if (q?.limit) b = b.limit(q.limit);
  return b;
}

function fail(op: string, table: string, error: { message: string; code?: string }): never {
  // Log without row data to avoid leaking personal information.
  console.error(`[db] ${op} ${table} failed: ${error.code ?? ""} ${error.message}`);
  throw new DbError(`Could not ${op} ${table}.`, error);
}

/** Supabase-backed store. Uses whichever client it is given: the request-scoped
 *  client (RLS as the signed-in user) or the service-role client (server jobs only). */
export class SupabaseStore implements Db {
  readonly kind = "supabase" as const;
  constructor(private client: SupabaseClient) {}

  async list<T extends TableName>(table: T, q?: Query): Promise<Row<T>[]> {
    const { data, error } = await apply(this.client.from(table).select("*"), q);
    if (error) fail("read", table, error);
    return (data ?? []) as Row<T>[];
  }

  async first<T extends TableName>(table: T, q: Query) {
    const rows = await this.list(table, { ...q, limit: 1 });
    return rows[0] ?? null;
  }

  async insert<T extends TableName>(table: T, values: Partial<Row<T>>) {
    const { data, error } = await this.client.from(table).insert(values as any).select("*").single();
    if (error) fail("create", table, error);
    return data as Row<T>;
  }

  async append<T extends TableName>(table: T, values: Partial<Row<T>>) {
    const { error } = await this.client.from(table).insert(values as any);
    if (error) fail("create", table, error);
  }

  async update<T extends TableName>(table: T, eq: Record<string, unknown>, patch: Partial<Row<T>>) {
    const { data, error } = await apply(this.client.from(table).update(patch as any), { eq }).select("*");
    if (error) fail("update", table, error);
    return (data ?? []) as Row<T>[];
  }

  async upsert<T extends TableName>(table: T, values: Partial<Row<T>>) {
    const { data, error } = await this.client
      .from(table)
      .upsert(values as any, { onConflict: primaryKeys[table] })
      .select("*")
      .single();
    if (error) fail("save", table, error);
    return data as Row<T>;
  }

  async remove<T extends TableName>(table: T, eq: Record<string, unknown>) {
    const { error } = await apply(this.client.from(table).delete(), { eq });
    if (error) fail("delete", table, error);
  }

  async count<T extends TableName>(table: T, q?: Query) {
    const { count, error } = await apply(this.client.from(table).select("*", { count: "exact", head: true }), {
      ...q,
      order: undefined,
      limit: undefined,
    });
    if (error) fail("count", table, error);
    return count ?? 0;
  }
}
