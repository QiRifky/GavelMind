import { describe, expect, it } from "vitest";
import { checkEventRule } from "@/lib/rule-evidence";
import { reportForEvent, judgeTotal, snapshot } from "@/lib/api";
import type { EventContext, EventRule } from "@/lib/api";
import type { RepositoryEvidence } from "@/lib/analysis";
import { reportFromAnalysis } from "@/lib/analysis";
import { fixtureReport } from "./analysis-fixture";

const windowRule: EventRule = { id: "event-window", label: "Run from Nov 23 to Nov 29", enabled: true };
const event: EventContext = { name: "Hacksgiving", url: "https://example.com/event", confirmed: true, summary: "Hacksgiving 2026.", rules: [windowRule] };
const repo: RepositoryEvidence = { name: "test/project", url: "https://github.com/test/project", description: "", languages: [], readme: "Public README.", documents: [{ path: "src/gateway.ts", url: "https://github.com/test/project/blob/main/src/gateway.ts", text: 'const host = "https://api.sprites.dev/v1/gateway/github/";' }], commits: ["2026-11-22T23:59:59Z", "2026-11-23T00:00:00Z", "2026-11-29T23:59:59Z", "2026-11-30T00:00:00Z", "2025-11-23T00:00:00Z"], commitsTruncated: false };
const rule = (label: string): EventRule => ({ id: "event-test", label, enabled: true });

describe("repository-backed event checks", () => {
  it("includes Nov 23–29 2026 and excludes adjacent dates and other years without declaring eligibility", () => {
    expect(checkEventRule(windowRule, event, repo)).toMatchObject({ result: "warn", evidenceUrl: `${repo.url}/commits` });
    expect(checkEventRule(windowRule, event, repo).reason).toContain("2 fetched commit date(s) within 2026-11-23–2026-11-29");
  });
  it("warns about incomplete history instead of claiming no qualifying work", () => {
    expect(checkEventRule(windowRule, event, { ...repo, commits: [], commitsTruncated: true }).reason).toContain("Commit history is incomplete");
    expect(checkEventRule(windowRule, event, { ...repo, commits: [], commitsTruncated: true }).result).toBe("warn");
  });
  it("never guesses the event year from today or repository dates", () => {
    expect(checkEventRule(windowRule, { ...event, summary: "Hacksgiving." }, repo).reason).toContain("year is missing or ambiguous");
  });
  it("does not confuse submission deadlines with build dates", () => {
    expect(checkEventRule(rule("Submit before midnight PST on Nov 29"), event, repo)).toMatchObject({ result: "warn", evidenceUrl: event.url });
  });
  it("finds Sprites and connector source references but does not claim they actually run", () => {
    const check = checkEventRule(rule("Agent must run on Sprites and use a connector"), event, repo);
    expect(check.result).toBe("warn");
    expect(check.reason).toContain("2/2 requested integrations");
    expect(check.reason).toContain(repo.documents[0]?.text);
    expect(check.evidenceUrl).toBe(repo.documents[0]?.url);
  });
  it("missing integration evidence is not failure", () => {
    expect(checkEventRule(rule("Use Sprites and a connector"), event, { ...repo, documents: [] }).result).toBe("warn");
  });
  it.each(["Have a Fly.io account", "Share demo on X", "One entry per developer", "Follow Fly.io terms of service", "Runs successfully"])("keeps external requirement %s unverified", (label) => {
    expect(checkEventRule(rule(label), event, repo).result).toBe("warn");
  });
  it("passes only the directly verified public repository fact", () => {
    expect(checkEventRule(rule("Provide a public repository"), event, repo).result).toBe("pass");
    expect(checkEventRule(rule("Provide a public repository and a demo"), event, repo).result).toBe("warn");
  });
  it("passes README availability only when content was actually fetched", () => {
    expect(checkEventRule(rule("Provide a README"), event, repo).result).toBe("pass");
    expect(checkEventRule(rule("Provide a README"), event, { ...repo, readme: "" }).result).toBe("warn");
  });
  it("old reports explicitly require reanalysis rather than inventing missing evidence", () => {
    expect(checkEventRule(windowRule, event).reason).toContain("Analyze the project again");
  });
  it("discards fabricated AI rule quotes and ignores stale rule identities", () => {
    const input = { project: { id: "rules", repoUrl: repo.url }, criteria: [], rules: [{ id: "event-test", label: "Use a connector" }] };
    const output = { summary: ["One.", "Two.", "Three."], does: "One.", doesNot: "Unknown.", drafts: [], ruleEvidence: [{ ruleId: "event-test", sourcePath: "src/gateway.ts", quote: "Never in source" }] };
    expect(reportFromAnalysis(input, repo, "test", output).ruleEvidence).toEqual([]);
    const quote = repo.documents[0]?.text ?? "";
    const valid = reportFromAnalysis(input, repo, "test", { ...output, ruleEvidence: [{ ruleId: "event-test", sourcePath: "src/gateway.ts", quote }] });
    expect(valid.ruleEvidence).toHaveLength(1);
    const stale = checkEventRule(rule("Have an account"), event, repo, valid.ruleEvidence);
    expect(stale.evidenceUrl).toBe(event.url);
  });
  it("confirmed event reports display checks without changing judge scores or ranking", () => {
    const before = snapshot().judge;
    const report = { ...fixtureReport({ project: { id: "rules", repoUrl: repo.url }, criteria: [] }), repositoryEvidence: repo };
    const checked = reportForEvent(report, { ...event, rules: [windowRule, rule("Provide a public repository")] });
    expect(checked.checks.find((c) => c.id === "event-test")?.result).toBe("pass");
    expect(snapshot().judge).toBe(before);
    expect(judgeTotal({}, [{ id: "c1", name: "Creativity", weight: 100 }])).toBeNull();
  });
});