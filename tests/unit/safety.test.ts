import { describe, expect, it } from "vitest";
import { INTERVIEW_TRACKS } from "@/content/interview";
import { checklistFeedback } from "@/lib/interview/feedback";
import { needsSafetyResponse, SAFETY_RESPONSE } from "@/lib/sora/prompt";
import { safeNext } from "@/lib/validation/forms";

describe("safeNext", () => {
  it("allows same-site paths", () => expect(safeNext("/journal")).toBe("/journal"));
  it("blocks open redirects", () => {
    expect(safeNext("https://evil.example")).toBe("/dashboard");
    expect(safeNext("//evil.example")).toBe("/dashboard");
    expect(safeNext("/\\evil.example")).toBe("/dashboard");
    expect(safeNext(undefined)).toBe("/dashboard");
  });
});

describe("SORA safety", () => {
  it("detects risk language", () => {
    expect(needsSafetyResponse("I want to die")).toBe(true);
    expect(needsSafetyResponse("sometimes I think about hurting myself")).toBe(true);
  });
  it("does not trigger on ordinary worries", () => {
    expect(needsSafetyResponse("I'm nervous about my interview tomorrow")).toBe(false);
    expect(needsSafetyResponse("this deadline is killing me")).toBe(false);
  });
  it("points to emergency services and says it is an AI", () => {
    expect(SAFETY_RESPONSE).toContain("999");
    expect(SAFETY_RESPONSE).toContain("AI companion");
  });
});

describe("interview checklist feedback", () => {
  const q = INTERVIEW_TRACKS[0].questions[0];
  it("flags short answers", () => {
    const fb = checklistFeedback(q, "I am good.");
    expect(fb.source).toBe("checklist");
    expect(fb.suggestions.some((s) => s.includes("short"))).toBe(true);
  });
  it("recognises specific detail", () => {
    const answer = `${"I enjoy solving problems with people. ".repeat(8)}For example, last year I organised a 3-week volunteering project for 40 students and learned how to plan.`;
    const fb = checklistFeedback(q, answer);
    expect(fb.strengths.some((s) => s.includes("specific"))).toBe(true);
    expect(fb.wordCount).toBeGreaterThan(40);
  });
  it("never comments on accent or grammar", () => {
    const fb = checklistFeedback(q, "um so basically I like you know working with people and um helping");
    const all = [...fb.strengths, ...fb.suggestions].join(" ").toLowerCase();
    expect(all).not.toMatch(/accent|grammar|native/);
  });
});
