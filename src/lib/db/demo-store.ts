import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Db, Query } from "./store";
import { primaryKeys, type Row, type TableName, type Tables } from "./types";

/**
 * Local JSON-file data store for DEMO MODE only (no Supabase configured).
 * Single-process, no RLS: repositories scope every private query by user_id.
 * Not for production or multi-instance hosting.
 */

export interface DemoAuthUser {
  id: string;
  email: string;
  password_hash: string;
  created_at: string;
}
export interface DemoSession {
  token_hash: string;
  user_id: string;
  expires_at: string;
}

type TableData = { [K in TableName]: Tables[K][] };
interface DemoData {
  version: 1;
  seeded: boolean;
  tables: TableData;
  auth: { users: DemoAuthUser[]; sessions: DemoSession[] };
}

const TIMESTAMPED_UPDATE = new Set<TableName>([
  "profiles", "user_preferences", "membership_plans", "memberships", "growth_worlds", "activities",
  "journal_entries", "goals", "sora_conversations", "perspectives", "platform_settings", "usage_counters", "personality_insights",
]);
const HAS_CREATED_AT = new Set<TableName>(
  (Object.keys(primaryKeys) as TableName[]).filter(
    (t) => !["user_preferences", "membership_plans", "growth_worlds", "activities", "content_categories", "platform_settings", "usage_counters"].includes(t),
  ),
);

const DEFAULTS: Partial<{ [K in TableName]: Partial<Tables[K]> }> = {
  profiles: { display_name: null, age_confirmed_at: null, focus_areas: [], opportunities: [], confidence_areas: [], onboarding_completed_at: null, last_active_at: null },
  user_preferences: { analytics_consent: false, product_emails: false, sora_save_history: true, sora_use_personality: false },
  memberships: { status: "active", billing_interval: "none", current_period_end: null, cancel_at_period_end: false, provider: "none", provider_customer_id: null, provider_subscription_id: null },
  journal_entries: { kind: "reflection", world_id: null, tags: [] },
  goals: { why: "", world_id: null, target_date: null, status: "active", reflection: "", completed_at: null },
  goal_steps: { due_date: null, done: false, sort_order: 0, completed_at: null },
  confidence_checkins: { note: "" },
  interview_sessions: { self_rating: null },
  communication_practice_sessions: { duration_seconds: null, words_per_minute: null, self_assessment: {}, notes: "" },
  scenario_sessions: { reflection: "" },
  sora_conversations: { context: null },
  perspectives: { category_id: null, contributor_name: null, contributor_role: null, contributor_consent: false, media_url: null, is_sample: false, status: "draft", published_at: null },
  contact_messages: { status: "new" },
  audit_logs: { target_id: null, metadata: {} },
  subscription_events: { user_id: null, membership_id: null, payload: {} },
  usage_counters: { sora_messages: 0, ai_feedback: 0 },
  personality_snapshots: { is_validated: true, context: "general", feedback_rating: null },
  personality_insights: { user_text: null, user_edited: false, hidden: false, source_dimensions: [], exercise_ids: [] },
  identity_reflections: { snapshot_id: null, personal_values: [], interests: [], strengths: [], current_transition: null, free_text: null },
};

function emptyData(): DemoData {
  const tables = Object.fromEntries((Object.keys(primaryKeys) as TableName[]).map((t) => [t, []])) as unknown as TableData;
  return { version: 1, seeded: false, tables, auth: { users: [], sessions: [] } };
}

function matches(row: Record<string, unknown>, q?: Query) {
  if (!q) return true;
  for (const [k, v] of Object.entries(q.eq ?? {})) {
    if (v === null ? row[k] !== null && row[k] !== undefined : row[k] !== v) return false;
  }
  if (q.in && !q.in.values.includes(row[q.in.column])) return false;
  for (const [k, v] of Object.entries(q.gte ?? {})) {
    if (String(row[k] ?? "") < v) return false;
  }
  return true;
}

function applyQuery<T>(rows: T[], q?: Query): T[] {
  let out = rows.filter((r) => matches(rec(r), q));
  if (q?.order) {
    const { column, ascending = true } = q.order;
    out = [...out].sort((a, b) => {
      const av = rec(a)[column] as string | number;
      const bv = rec(b)[column] as string | number;
      if (av === bv) return 0;
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      return (av < bv ? -1 : 1) * (ascending ? 1 : -1);
    });
  }
  if (q?.limit) out = out.slice(0, q.limit);
  return out;
}

const clone = <T,>(v: T): T => structuredClone(v);
const rec = (v: unknown) => v as Record<string, unknown>;

class DemoStore implements Db {
  readonly kind = "demo" as const;
  private data: DemoData | null = null;
  private loading: Promise<DemoData> | null = null;
  private writeChain: Promise<void> = Promise.resolve();
  private file = path.join(process.env.DEMO_DATA_DIR ?? path.join(process.cwd(), ".data"), "demo-db.json");

  async load(): Promise<DemoData> {
    if (this.data) return this.data;
    if (!this.loading) {
      this.loading = (async () => {
        try {
          const raw = await fs.readFile(this.file, "utf8");
          const parsed = JSON.parse(raw) as DemoData;
          const base = emptyData();
          parsed.tables = { ...base.tables, ...parsed.tables };
          this.data = parsed;
        } catch {
          this.data = emptyData();
        }
        return this.data;
      })();
    }
    return this.loading;
  }

  async persist() {
    const snapshot = JSON.stringify(this.data);
    this.writeChain = this.writeChain.then(async () => {
      await fs.mkdir(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.${process.pid}.tmp`;
      await fs.writeFile(tmp, snapshot, { mode: 0o600 });
      await fs.rename(tmp, this.file);
    });
    await this.writeChain;
  }

  async raw() {
    return this.load();
  }

  async list<T extends TableName>(table: T, q?: Query): Promise<Row<T>[]> {
    const d = await this.load();
    return clone(applyQuery(d.tables[table] as Row<T>[], q));
  }

  async first<T extends TableName>(table: T, q: Query) {
    const rows = await this.list(table, { ...q, limit: 1 });
    return rows[0] ?? null;
  }

  private build<T extends TableName>(table: T, values: Partial<Row<T>>): Row<T> {
    const now = new Date().toISOString();
    const pk = primaryKeys[table];
    const row: Record<string, unknown> = { ...(DEFAULTS[table] ?? {}), ...values };
    if (row[pk] === undefined && pk === "id") row.id = randomUUID();
    if (HAS_CREATED_AT.has(table) && !row.created_at) row.created_at = now;
    if (TIMESTAMPED_UPDATE.has(table)) row.updated_at = now;
    return row as unknown as Row<T>;
  }

  async append<T extends TableName>(table: T, values: Partial<Row<T>>) {
    await this.insert(table, values);
  }

  async insert<T extends TableName>(table: T, values: Partial<Row<T>>) {
    const d = await this.load();
    const row = this.build(table, values);
    const pk = primaryKeys[table];
    const rows = d.tables[table] as Row<T>[];
    if (rows.some((r) => rec(r)[pk] === rec(row)[pk])) {
      throw new Error(`Duplicate key in ${table}`);
    }
    rows.push(row);
    await this.persist();
    return clone(row);
  }

  async update<T extends TableName>(table: T, eq: Record<string, unknown>, patch: Partial<Row<T>>) {
    const d = await this.load();
    const updated: Row<T>[] = [];
    const rows = d.tables[table] as Row<T>[];
    rows.forEach((r, i) => {
      if (matches(rec(r), { eq })) {
        const next = { ...r, ...patch } as Row<T>;
        if (TIMESTAMPED_UPDATE.has(table)) rec(next).updated_at = new Date().toISOString();
        rows[i] = next;
        updated.push(next);
      }
    });
    if (updated.length) await this.persist();
    return clone(updated);
  }

  async upsert<T extends TableName>(table: T, values: Partial<Row<T>>) {
    const pk = primaryKeys[table];
    const key = rec(values)[pk];
    if (key !== undefined) {
      const existing = await this.first(table, { eq: { [pk]: key } });
      if (existing) {
        const [row] = await this.update(table, { [pk]: key }, values);
        return row;
      }
    }
    return this.insert(table, values);
  }

  async remove<T extends TableName>(table: T, eq: Record<string, unknown>) {
    const d = await this.load();
    const before = d.tables[table].length;
    (d.tables[table] as Row<T>[]) = (d.tables[table] as Row<T>[]).filter((r) => !matches(rec(r), { eq }));
    if (d.tables[table].length !== before) await this.persist();
  }

  async count<T extends TableName>(table: T, q?: Query) {
    const d = await this.load();
    return applyQuery(d.tables[table] as Row<T>[], { ...q, limit: undefined }).length;
  }
}

const globalForDemo = globalThis as unknown as { __m2uDemoStore?: DemoStore };
export const demoStore = (globalForDemo.__m2uDemoStore ??= new DemoStore());
