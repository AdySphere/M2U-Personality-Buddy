import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db/store";

const dir = mkdtempSync(path.join(tmpdir(), "ady-test-"));
let db: Db;

beforeAll(async () => {
  process.env.DEMO_DATA_DIR = dir;
  ({ demoStore: db } = await import("@/lib/db/demo-store"));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("demo store", () => {
  it("scopes reads and deletes by user", async () => {
    await db.insert("journal_entries", { user_id: "alice", title: "A", body: "alice private", kind: "reflection", tags: [] });
    await db.insert("journal_entries", { user_id: "bob", title: "B", body: "bob private", kind: "reflection", tags: [] });
    const alice = await db.list("journal_entries", { eq: { user_id: "alice" } });
    expect(alice).toHaveLength(1);
    expect(alice[0].body).toBe("alice private");
    await db.remove("journal_entries", { user_id: "alice" });
    expect(await db.count("journal_entries", { eq: { user_id: "alice" } })).toBe(0);
    expect(await db.count("journal_entries", { eq: { user_id: "bob" } })).toBe(1);
  });
  it("generates ids and timestamps", async () => {
    const row = await db.insert("goals", { user_id: "alice", title: "Speak up once a week", why: "", status: "active", reflection: "" });
    expect(row.id).toMatch(/[0-9a-f-]{36}/);
    expect(row.created_at).toBeTruthy();
  });
  it("updates only matching rows", async () => {
    const g = await db.insert("goals", { user_id: "bob", title: "Bob goal", why: "", status: "active", reflection: "" });
    const changed = await db.update("goals", { id: g.id, user_id: "alice" }, { title: "hijack" });
    expect(changed).toHaveLength(0);
    expect((await db.first("goals", { eq: { id: g.id } }))?.title).toBe("Bob goal");
  });
});
