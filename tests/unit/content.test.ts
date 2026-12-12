import { describe, expect, it } from "vitest";
import { DEFAULT_ACTIVITIES } from "@/content/activities";
import { INTERVIEW_TRACKS } from "@/content/interview";
import { SAMPLE_PERSPECTIVES } from "@/content/perspectives";
import { SCENARIOS } from "@/content/scenarios";
import { DEFAULT_WORLDS } from "@/content/worlds";
import type { ToolContent } from "@/lib/db/types";

describe("worlds and activities", () => {
  it("has five worlds with unique ids", () => {
    expect(DEFAULT_WORLDS).toHaveLength(5);
    expect(new Set(DEFAULT_WORLDS.map((w) => w.id)).size).toBe(5);
  });
  it("every activity belongs to a world and has a unique id", () => {
    const worlds = new Set(DEFAULT_WORLDS.map((w) => w.id));
    expect(new Set(DEFAULT_ACTIVITIES.map((a) => a.id)).size).toBe(DEFAULT_ACTIVITIES.length);
    for (const a of DEFAULT_ACTIVITIES) expect(worlds.has(a.world_id), a.id).toBe(true);
  });
  it("every world has at least one Explorer activity", () => {
    for (const w of DEFAULT_WORLDS) expect(DEFAULT_ACTIVITIES.some((a) => a.world_id === w.id && a.min_tier === "explorer"), w.id).toBe(true);
  });
  it("tool activities link to portal routes", () => {
    const routes = ["/journal", "/goals", "/check-in", "/sora", "/interview", "/practice", "/scenarios"];
    for (const a of DEFAULT_ACTIVITIES.filter((x) => x.kind === "tool")) {
      const href = (a.content as ToolContent).href;
      expect(routes.some((r) => href === r || href.startsWith(`${r}/`) || href.startsWith(`${r}?`)), `${a.id} → ${href}`).toBe(true);
    }
  });
});

describe("scenarios", () => {
  for (const s of SCENARIOS) {
    it(`${s.id}: every choice leads to a real node or ends`, () => {
      expect(s.nodes[s.start]).toBeDefined();
      for (const node of Object.values(s.nodes)) {
        expect(node.choices.length).toBeGreaterThan(0);
        for (const c of node.choices) if (c.next !== null) expect(s.nodes[c.next], `${node.id}/${c.id}`).toBeDefined();
      }
    });
    it(`${s.id}: every node is reachable and the graph ends`, () => {
      const seen = new Set<string>();
      const stack = [s.start];
      let endings = 0;
      while (stack.length) {
        const id = stack.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        for (const c of s.nodes[id].choices) {
          if (c.next) stack.push(c.next);
          else endings++;
        }
      }
      expect(seen.size).toBe(Object.keys(s.nodes).length);
      expect(endings).toBeGreaterThan(0);
    });
  }
});

describe("interview tracks", () => {
  it("have unique question ids within each track", () => {
    for (const t of INTERVIEW_TRACKS) expect(new Set(t.questions.map((q) => q.id)).size, t.id).toBe(t.questions.length);
  });
});

describe("perspectives", () => {
  it("development samples are labelled and contain no invented names", () => {
    for (const p of SAMPLE_PERSPECTIVES) {
      expect(p.is_sample).toBe(true);
      expect(p.contributor_name).toBeNull();
      expect(p.title.toLowerCase()).toContain("sample");
    }
  });
});
