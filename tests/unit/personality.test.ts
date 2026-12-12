import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { DIMENSIONS, EXERCISES, INSTRUMENT, ITEMS } from "@/content/personality";
import {
  bandFor, compareTraits, describeTrait, generateInsights, lintCopy, scoreAnswers, type Answers, type TraitResult,
} from "@/lib/personality";
import { buildSoraSystemPrompt, needsSafetyResponse, personalitySummary } from "@/lib/sora/prompt";

const fill = (v: (n: number) => number): Answers => Object.fromEntries(ITEMS.map((i) => [String(i.n), v(i.n)]));
const trait = (dimension: TraitResult["dimension"], score: number, extra: Partial<TraitResult> = {}): TraitResult => ({
  dimension, score, band: bandFor(score), confidenceRange: [Math.max(0, score - 10), Math.min(100, score + 10)], ...extra,
});

describe("IPIP-50 scoring key", () => {
  // Published key (ipip.ori.org): + items per factor; everything else is reverse keyed.
  const plus: Record<string, number[]> = {
    extraversion: [1, 11, 21, 31, 41],
    agreeableness: [7, 17, 27, 37, 42, 47],
    conscientiousness: [3, 13, 23, 33, 43, 48],
    emotionalStability: [9, 19],
    openness: [5, 15, 25, 35, 40, 45, 50],
  };
  const minus: Record<string, number[]> = {
    extraversion: [6, 16, 26, 36, 46],
    agreeableness: [2, 12, 22, 32],
    conscientiousness: [8, 18, 28, 38],
    emotionalStability: [4, 14, 24, 29, 34, 39, 44, 49],
    openness: [10, 20, 30],
  };
  it("has 50 items, 10 per dimension, keyed as published", () => {
    expect(ITEMS).toHaveLength(50);
    for (const d of DIMENSIONS) {
      const items = ITEMS.filter((i) => i.dimension === d.id);
      expect(items).toHaveLength(10);
      expect(items.filter((i) => i.keyed === 1).map((i) => i.n)).toEqual(plus[d.id]);
      expect(items.filter((i) => i.keyed === -1).map((i) => i.n)).toEqual(minus[d.id]);
    }
  });
  it("scores 0–100 with reverse keying", () => {
    const top = scoreAnswers(fill((n) => (ITEMS[n - 1].keyed === 1 ? 5 : 1)))!;
    expect(top.every((t) => t.score === 100 && t.band === "higher")).toBe(true);
    const mid = scoreAnswers(fill(() => 3))!;
    expect(mid.every((t) => t.score === 50 && t.band === "middle")).toBe(true);
  });
  it("refuses incomplete answers", () => {
    const a = fill(() => 3);
    delete a["17"];
    expect(scoreAnswers(a)).toBeNull();
  });
});

describe("Discover yourself acceptance tests", () => {
  it("T1: lower extraversion is described as a tendency, never as 'introvert'", () => {
    const text = describeTrait(trait("extraversion", 15));
    expect(text).toContain("recharging in quieter settings");
    expect(text.toLowerCase()).not.toContain("introvert");
    expect(text).toMatch(/^Right now, your answers suggest you lean/);
  });
  it("T2: the user's own description replaces ours", () => {
    const t = trait("extraversion", 15, { userEdited: true, userDescription: "I love people, I just need quiet mornings." });
    expect(describeTrait(t)).toBe("I love people, I just need quiet mornings.");
  });
  it("T3: comparisons are neutral", () => {
    const rows = compareTraits([trait("extraversion", 30)], [trait("extraversion", 60)]);
    expect(rows[0].text).toMatch(/^Moved a little toward/);
    expect(rows[0].text).toContain("normal");
    expect(rows[0].text).not.toMatch(/better|worse|improv|declin/i);
    expect(compareTraits([trait("openness", 50)], [trait("openness", 55)])[0].text).toBe("About the same as last time.");
  });
  it("T4: risk language in free text triggers the safety response", () => {
    expect(needsSafetyResponse("lately I don't want to be alive")).toBe(true);
    expect(needsSafetyResponse("I value honesty and family")).toBe(false);
  });
  it("T5: the language lint blocks type labels", () => {
    expect(lintCopy("You are an ENFP.")).not.toHaveLength(0);
    expect(lintCopy("You're an introvert.")).toContain("type-label");
    expect(lintCopy("Your neuroticism score is high")).toContain("neuroticism");
    expect(lintCopy("Based on MBTI, you...")).toContain("mbti-name");
    expect(lintCopy("You tend to recharge in quieter settings.")).toEqual([]);
  });
  it("T6: the instrument is labelled and sourced", () => {
    expect(INSTRUMENT.name).toContain("IPIP");
    expect(INSTRUMENT.source).toContain("ipip.ori.org");
  });
  it("T7: every insight links at least one real exercise, and all copy passes the lint", () => {
    const ids = new Set(EXERCISES.map((e) => e.id));
    for (const pattern of [() => 1, () => 3, () => 5, (n: number) => (n % 2 ? 1 : 5)]) {
      for (const flip of [false, true]) {
        const traits = scoreAnswers(fill((n) => (flip && ITEMS[n - 1].keyed === -1 ? 6 - pattern(n) : pattern(n))))!;
        const insights = generateInsights(traits);
        expect(insights.length).toBeGreaterThan(0);
        for (const i of insights) {
          expect(i.suggestedExerciseIds.length).toBeGreaterThan(0);
          i.suggestedExerciseIds.forEach((id) => expect(ids.has(id)).toBe(true));
          expect(lintCopy(i.text)).toEqual([]);
        }
        for (const t of traits) expect(lintCopy(describeTrait(t))).toEqual([]);
      }
    }
    for (const d of DIMENSIONS) {
      for (const s of [d.description, d.higher.tradeOff, d.lower.tradeOff, ...d.higher.strengths, ...d.lower.strengths]) expect(lintCopy(s)).toEqual([]);
    }
  });
});

describe("T8: SORA personality sharing", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "m2u-pers-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  it("is off by default for new users", async () => {
    process.env.DEMO_DATA_DIR = dir;
    const { demoStore } = await import("@/lib/db/demo-store");
    const prefs = await demoStore.upsert("user_preferences", { user_id: "new-user" });
    expect(prefs.sora_use_personality).toBe(false);
  });
  it("only includes a snapshot in SORA's prompt when one is passed", () => {
    const without = buildSoraSystemPrompt({ name: null, focusAreas: [], context: "general" });
    expect(without).not.toContain("Discover yourself snapshot");
    expect(without).toContain("never \"neuroticism\"");
    const summary = personalitySummary([trait("extraversion", 15)]);
    const withIt = buildSoraSystemPrompt({ name: null, focusAreas: [], context: "general", personality: summary });
    expect(withIt).toContain("Discover yourself snapshot");
    expect(summary).not.toMatch(/\d/);
  });
});
